import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, 
  Sparkles, 
  Upload, 
  ArrowRight, 
  Check, 
  Coins, 
  Baby, 
  Music, 
  Activity, 
  Compass, 
  Gift, 
  Calendar, 
  MessageSquare, 
  RotateCcw, 
  Play, 
  Pause, 
  Info, 
  Sparkle,
  RefreshCw,
  X
} from "lucide-react";
import { PRENATAL_WEEKS, WeeklyGuide, PrenatalTask } from "./data/prenatalData";
import { BabyProfile, UserStats, ChatMessage, DiaryEntry, MissionReflection } from "./types";
import { ChevronLeft, ChevronRight, BookOpen, Trash2, Edit } from "lucide-react";

// Helper for simple dates
const getTodayDateString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function App() {
  // --- 1. Screen / Startup State ---
  const [isStarted, setIsStarted] = useState<boolean>(() => {
    const saved = localStorage.getItem("kkumteul_started");
    return saved === "true";
  });

  // --- 2. Tab State ---
  // "home" (Baby face & chat), "curation" (Weekly guidance tasks), "diary" (Prenatal record calendar)
  const [activeTab, setActiveTab] = useState<"home" | "curation" | "diary">("home");

  // --- prenatal Diary (Prenatal Record Calendar) State ---
  const [diaries, setDiaries] = useState<Record<string, DiaryEntry>>(() => {
    const saved = localStorage.getItem("kkumteul_diaries");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      [getTodayDateString()]: {
        date: getTodayDateString(),
        title: "소중한 꿈틀이와의 하루 시작 🌸",
        content: "오늘 초음파로 동글동글 뛰어노는 꿈틀이를 보았다. 심장소리도 힘차고 안정적였다. 우리 곁에 와줘서 너무 고마워, 사랑해 💕",
        mood: "💖",
        motherStatus: "가뿐함",
        babyStatus: "아주 활발함!"
      }
    };
  });

  // Keep track of the active month and year showing on the calendar
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Date>(new Date());
  // Selected date on the calendar, defaults to today
  const [selectedCalendarDateStr, setSelectedCalendarDateStr] = useState<string>(getTodayDateString());

  // Input bindings for writing/editing diaries
  const [diaryTitleInput, setDiaryTitleInput] = useState<string>("");
  const [diaryContentInput, setDiaryContentInput] = useState<string>("");
  const [diaryMoodInput, setDiaryMoodInput] = useState<string>("💖");
  const [diaryMotherStatusInput, setDiaryMotherStatusInput] = useState<string>("좋음");
  const [diaryBabyStatusInput, setDiaryBabyStatusInput] = useState<string>("평소와 비슷함");
  const [isEditingDiary, setIsEditingDiary] = useState<boolean>(false);

  // --- prenatal Short Mission Reflections State ---
  const [taskReflectionsInput, setTaskReflectionsInput] = useState<Record<string, string>>({});
  const [archivedReflections, setArchivedReflections] = useState<MissionReflection[]>(() => {
    const saved = localStorage.getItem("kkumteul_mission_reflections");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "init_1",
        taskId: "m1",
        taskTitle: "숲속 지저귀는 새소리 감상",
        category: "audio",
        date: getTodayDateString(),
        reflection: "숲속 새소리를 들으니 뱃속의 꿈틀이가 활발하게 움직이는 것 같고 마음속 가득 따스한 행복과 안정감을 느꼈어요. 🌿💕"
      }
    ];
  });


  // --- 3. User Statistics State ---
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("kkumteul_user_stats");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          return {
            points: typeof parsed.points === "number" ? parsed.points : 200,
            completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
            completedHistory: (parsed.completedHistory && typeof parsed.completedHistory === "object") ? parsed.completedHistory : {},
            purchasedItems: Array.isArray(parsed.purchasedItems) ? parsed.purchasedItems : [],
            gestationalWeek: typeof parsed.gestationalWeek === "number" ? parsed.gestationalWeek : 12,
            babyNickname: typeof parsed.babyNickname === "string" ? parsed.babyNickname : "",
          };
        }
      } catch (e) {
        // Fallback
      }
    }
    return {
      points: 200, // Starts with some welcome points
      completedTasks: [],
      completedHistory: {},
      purchasedItems: [],
      gestationalWeek: 12, // Default 12 weeks
      babyNickname: "",
    };
  });

  // --- 4. Baby Profile State ---
  const [babyProfile, setBabyProfile] = useState<BabyProfile | null>(() => {
    const saved = localStorage.getItem("kkumteul_baby_profile");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return null;
  });

  // --- 5. Upload Fields ---
  const [motherPhoto, setMotherPhoto] = useState<string>("");
  const [fatherPhoto, setFatherPhoto] = useState<string>("");
  const [motherTraits, setMotherTraits] = useState<string>("");
  const [fatherTraits, setFatherTraits] = useState<string>("");
  const [dragActiveRole, setDragActiveRole] = useState<'mother' | 'father' | null>(null);

  // Manual customization variables for the baby
  const [selectedEyes, setSelectedEyes] = useState<string>("big");
  const [selectedHair, setSelectedHair] = useState<string>("curly");
  const [selectedCheeks, setSelectedCheeks] = useState<string>("rosy");
  const [selectedHatColor, setSelectedHatColor] = useState<string>("pink");
  const [selectedExpression, setSelectedExpression] = useState<string>("smile");

  // --- 6. Loading States ---
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const loadingMessages = [
    "엄마와 아빠의 기분 좋은 기운을 결합하는 중...",
    "유전적 조화 속에 솜털과 눈동자를 정성껏 상상하는 중...",
    "아기를 위한 포근한 햇살 가득한 방을 그리는 중...",
    "세상에서 제일 사랑스러운 꿈틀이를 완성하고 있어요 ✨"
  ];

  // --- 7. Interactive Communion Chat State ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("kkumteul_chats");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: "welcome",
        sender: "baby",
        text: "안녕 엄마 아빠! 뱃속에서 매일매일 자라고 있는 꿈틀이에요. 제 심장 소리 들리시나요? 절 사랑스럽게 부르고 대화를 나누어주세요! 👶💕",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatSending, setIsChatSending] = useState<boolean>(false);

  // --- 8. Music Player State (Audio Prenatal Guidance) ---
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [selectedSound, setSelectedSound] = useState<string>("nature_forest");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- 9. Confetti & Accomplishment Notification ---
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [recentCompletedTaskTitle, setRecentCompletedTaskTitle] = useState<string>("");
  const [recentTaskPoints, setRecentTaskPoints] = useState<number>(0);

  // --- 10. Non-Blocking Custom Toast System ---
  const [toastMsg, setToastMsg] = useState<{ title: string; body: string; type?: "success" | "warning" | "info" } | null>(null);

  const showToast = (title: string, body: string, type: "success" | "warning" | "info" = "success") => {
    setToastMsg({ title, body, type });
    const timer = setTimeout(() => {
      setToastMsg((prev) => {
        // Only clear if it is the same toast (avoid overlapping timer clearance)
        if (prev?.title === title && prev?.body === body) {
          return null;
        }
        return prev;
      });
    }, 3000);
    return () => clearTimeout(timer);
  };

  const safeConfirm = (msg: string): boolean => {
    try {
      return window.confirm(msg);
    } catch (e) {
      // Return true as a fallback so the action is still executable in sandboxed iframes
      return true;
    }
  };

  // --- Persistence Side-Effects ---
  useEffect(() => {
    localStorage.setItem("kkumteul_started", String(isStarted));
  }, [isStarted]);

  useEffect(() => {
    localStorage.setItem("kkumteul_user_stats", JSON.stringify(userStats));
  }, [userStats]);

  useEffect(() => {
    localStorage.setItem("kkumteul_diaries", JSON.stringify(diaries));
  }, [diaries]);

  useEffect(() => {
    localStorage.setItem("kkumteul_mission_reflections", JSON.stringify(archivedReflections));
  }, [archivedReflections]);

  // Sync inputs when selected date changes or diaries dictionary upgrades
  useEffect(() => {
    const existing = diaries[selectedCalendarDateStr];
    if (existing) {
      setDiaryTitleInput(existing.title);
      setDiaryContentInput(existing.content);
      setDiaryMoodInput(existing.mood);
      setDiaryMotherStatusInput(existing.motherStatus);
      setDiaryBabyStatusInput(existing.babyStatus);
      setIsEditingDiary(false);
    } else {
      setDiaryTitleInput("");
      setDiaryContentInput("");
      setDiaryMoodInput("💖");
      setDiaryMotherStatusInput("좋음");
      setDiaryBabyStatusInput("평소와 비슷함");
      setIsEditingDiary(true);
    }
  }, [selectedCalendarDateStr, diaries]);

  useEffect(() => {
    if (babyProfile) {
      localStorage.setItem("kkumteul_baby_profile", JSON.stringify(babyProfile));
    } else {
      localStorage.removeItem("kkumteul_baby_profile");
    }
  }, [babyProfile]);

  useEffect(() => {
    localStorage.setItem("kkumteul_chats", JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Loading Step increment simulation
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Handle Preset Fast Loading for testing
  const applyPresetParentsDetails = (style: "styleA" | "styleB") => {
    if (style === "styleA") {
      setMotherTraits("둥그런 큰 단발머리 눈망울, 하트 입술, 희고 깨끗한 피부");
      setFatherTraits("다정한 검은 뿔테 안경, 듬직하고 조화로운 눈썹, 높은 콧대");
      setSelectedEyes("big");
      setSelectedHair("straight");
      setSelectedCheeks("rosy");
      setSelectedHatColor("pink");
      setSelectedExpression("smile");
      // Beautiful mock photo
      setMotherPhoto("preset_mother_docile");
      setFatherPhoto("preset_father_studious");
    } else {
      setMotherTraits("시원어린 긴 곱슬머리 눈매, 사랑스러운 애교살, 보송한 연분홍 볼");
      setFatherTraits("우뚝 선 스포츠형 갈색 바가지 머리, 시원하고 장난기 어린 눈매");
      setSelectedEyes("wink");
      setSelectedHair("curly");
      setSelectedCheeks("soft");
      setSelectedHatColor("blue");
      setSelectedExpression("laugh");
      setMotherPhoto("preset_mother_chic");
      setFatherPhoto("preset_father_active");
    }
  };

  const handleDragOver = (e: React.DragEvent, role: 'mother' | 'father') => {
    e.preventDefault();
    setDragActiveRole(role);
  };

  const handleDragLeave = () => {
    setDragActiveRole(null);
  };

  const handleDrop = (e: React.DragEvent, role: 'mother' | 'father') => {
    e.preventDefault();
    setDragActiveRole(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (role === 'mother') {
          setMotherPhoto(reader.result as string);
        } else {
          setFatherPhoto(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, role: 'mother' | 'father') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (role === 'mother') {
          setMotherPhoto(reader.result as string);
        } else {
          setFatherPhoto(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Resets the baby configuration to draw standard/alternative designs
  const handleResetBaby = () => {
    if (window.confirm("우리아이 얼굴을 다시 디자인하시겠습니까? (기존 얼굴과 데이터는 초기화됩니다)")) {
      setBabyProfile(null);
      setMotherPhoto("");
      setFatherPhoto("");
      setMotherTraits("");
      setFatherTraits("");
    }
  };

  // Core Generation Trigger
  const generateBabyFace = async () => {
    setIsGenerating(true);
    setLoadingStep(0);

    const payload = {
      motherPhoto: motherPhoto.startsWith("preset_") ? "" : motherPhoto,
      fatherPhoto: fatherPhoto.startsWith("preset_") ? "" : fatherPhoto,
      motherTraits: motherTraits || (motherPhoto.startsWith("preset_") ? "사랑스러운 미소, 단정한 눈비" : ""),
      fatherTraits: fatherTraits || (fatherPhoto.startsWith("preset_") ? "다정한 이미지, 강직한 이목구비" : ""),
      options: {
        eyes: selectedEyes,
        hair: selectedHair,
        cheeks: selectedCheeks,
        hatColor: selectedHatColor,
        expression: selectedExpression
      }
    };

    try {
      const res = await fetch("/api/baby/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setBabyProfile({
          babyImage: data.babyImage,
          explanation: data.explanation,
          usedAiImage: data.usedAiImage,
          eyes: selectedEyes,
          hair: selectedHair,
          cheeks: selectedCheeks,
          hatColor: selectedHatColor,
          expression: selectedExpression
        });

        // Add 100 points as congratulations
        setUserStats((prev) => ({
          ...prev,
          points: prev.points + 100
        }));

        setRecentCompletedTaskTitle("꿈틀이의 가상 탄생 상상 완료! 🎉");
        setRecentTaskPoints(100);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } catch (err) {
      console.error("Failed to generate baby:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Communion Dialogue trigger with the baby
  const sendMessageToBaby = async (prefText?: string) => {
    const textToSend = prefText || chatInput;
    if (!textToSend.trim() || isChatSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!prefText) setChatInput("");
    setIsChatSending(true);

    try {
      const res = await fetch("/api/baby/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          week: userStats.gestationalWeek,
          babyExplanation: babyProfile?.explanation || ""
        }),
      });

      const data = await res.json();
      if (data.success) {
        const babyMsg: ChatMessage = {
          id: `b-${Date.now()}`,
          sender: "baby",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages((prev) => [...prev, babyMsg]);
      }
    } catch (err) {
      console.error("Chat backend failed:", err);
      // Fallback
      const babyMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: "baby",
        text: "웅! 엄마 아빠의 다정한 목소리 다 들려요! 심장이 토닥토닥 설레고 정말 행복해진걸요 👶🧡 힘내세요!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, babyMsg]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Interactive Audios played within the sound curation
  const getSoundUrl = (soundKey: string) => {
    switch (soundKey) {
      case "nature_forest":
        return "https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav"; // forest birds chirping
      case "heartbeat_womb":
        return "https://assets.mixkit.co/active_storage/sfx/134/134-84.wav"; // heavy rhythmic beat
      case "classical_lullaby":
        return "https://assets.mixkit.co/active_storage/sfx/1930/1930-84.wav"; // sweet music box melody
      default:
        return "";
    }
  };

  const playSoundEffect = (soundKey: string) => {
    setSelectedSound(soundKey);
    setIsPlayingMusic(true);
    if (audioRef.current) {
      audioRef.current.src = getSoundUrl(soundKey);
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {});
    }
  };

  const toggleSoundPlay = () => {
    if (audioRef.current) {
      if (isPlayingMusic) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {});
      }
      setIsPlayingMusic(!isPlayingMusic);
    }
  };

  // Checklist Task execution
  const completeCurationTask = (task: PrenatalTask) => {
    const today = getTodayDateString();
    
    // Check if reflection is provided
    const userReflection = taskReflectionsInput[task.id]?.trim() || "";
    if (!userReflection) {
      showToast("소감 작성 완료 필요 🤰", "오늘 미션을 수행하고 느낀 점이나 소소한 한줄 소감을 적어주세요! 💕", "warning");
      return;
    }

    // Check if state has history
    const history = { ...userStats.completedHistory };
    if (!history[today]) {
      history[today] = [];
    }

    if (history[today].includes(task.id)) {
      showToast("실천 등록 완료 🌸", "이미 오늘의 실천을 등록하셨습니다! 내일도 함께 해주세요 💕", "info");
      return;
    }

    history[today].push(task.id);

    // Save reflection to archive
    const newReflectionObj: MissionReflection = {
      id: `${Date.now()}_${task.id}`,
      taskId: task.id,
      taskTitle: task.title,
      category: task.category,
      date: today,
      reflection: userReflection
    };

    setArchivedReflections((prev) => [newReflectionObj, ...prev]);

    setUserStats((prev) => ({
      ...prev,
      points: prev.points + task.points,
      completedTasks: [...prev.completedTasks, task.id],
      completedHistory: history
    }));

    // Clear user reflection input for this task
    setTaskReflectionsInput((prev) => {
      const copy = { ...prev };
      delete copy[task.id];
      return copy;
    });

    setRecentCompletedTaskTitle(task.title);

    setRecentTaskPoints(task.points);
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
    }, 4500);
  };

  // Save or Update a prenatal Diary Record
  const saveDiaryEntry = () => {
    if (!diaryTitleInput.trim()) {
      showToast("입력 오류 🌸", "일기 제목을 꼼꼼히 적어주세요! 🌸", "warning");
      return;
    }
    if (!diaryContentInput.trim()) {
      showToast("입력 오류 💕", "일기 내용을 다정하게 적어주세요! 💕", "warning");
      return;
    }

    const isNew = !diaries[selectedCalendarDateStr];

    const newEntry: DiaryEntry = {
      date: selectedCalendarDateStr,
      title: diaryTitleInput,
      content: diaryContentInput,
      mood: diaryMoodInput,
      motherStatus: diaryMotherStatusInput,
      babyStatus: diaryBabyStatusInput
    };

    setDiaries(prev => ({
      ...prev,
      [selectedCalendarDateStr]: newEntry
    }));

    // Reward user with 30 experience points for recording a memory
    if (isNew) {
      setUserStats(prev => ({
        ...prev,
        points: prev.points + 30
      }));
      showToast("일지 저장 성공 📝", "오늘의 소중한 태교 일기가 일지에 저장되었습니다! ✨ (+30 XP) 🌸", "success");
      setRecentCompletedTaskTitle(`소중한 오늘의 태교 일기 등록 완료! 📝`);
      setRecentTaskPoints(30);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4500);
    } else {
      showToast("수정 완료 ✨", "태교 일기가 성공적으로 수정되었습니다 ✨", "success");
    }

    setIsEditingDiary(false);
  };

  // Delete a prenatal Diary Record
  const deleteDiaryEntry = (dateKey: string) => {
    if (safeConfirm("정말로 이 날의 태교 일기를 삭제하시겠습니까?")) {
      setDiaries(prev => {
        const copy = { ...prev };
        delete copy[dateKey];
        return copy;
      });
      showToast("삭제 완료 🗑️", "일기가 삭제되었습니다.", "success");
    }
  };

  // Clean chats safely
  const clearChats = () => {
    if (safeConfirm("그동안 꿈틀이와 나눈 대화 기록을 지우시겠습니까?")) {
      setChatMessages([
        {
          id: "welcome",
          sender: "baby",
          text: "안녕 엄마 아빠! 뱃속에서 매일매일 자라고 있는 꿈틀이에요. 제 심장 소리 들리시나요? 절 사랑스럽게 부르고 대화를 나누어주세요! 👶💕",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  // Retrieve matching guidelines for current week
  const currentWeekData: WeeklyGuide = PRENATAL_WEEKS[userStats.gestationalWeek] || PRENATAL_WEEKS[12];

  // Calendar-specific calculations
  const calendarYear = currentCalendarDate.getFullYear();
  const calendarMonth = currentCalendarDate.getMonth();

  const getDaysInMonth = (yr: number, mth: number) => new Date(yr, mth + 1, 0).getDate();
  const getFirstDayIndex = (yr: number, mth: number) => new Date(yr, mth, 1).getDay();

  const daysInMonth = getDaysInMonth(calendarYear, calendarMonth);
  const firstDayIndex = getFirstDayIndex(calendarYear, calendarMonth);

  const prevMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Create grid cells (pads leading empty spots with null)
  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  return (
    <div id="kkumteul_app" className="min-h-screen bg-[#FFF9F5] text-[#4A4A4A] font-sans select-none transition-all duration-300">
      
      {/* Invisible HTML5 Audio source */}
      <audio ref={audioRef} src={getSoundUrl(selectedSound)} autoPlay={isPlayingMusic} />

      {/* 🔮 Confetti & Toast Notification Panel */}
      {showConfetti && (
        <div id="confetti-toast" className="fixed z-50 top-6 left-1/2 -translate-x-1/2 bg-white/95 border border-[#FFE4E1] shadow-[0_8px_30px_rgba(255,154,139,0.2)] rounded-[24px] p-5 w-[90%] max-w-sm flex items-center space-x-4 animate-bounce-subtle">
          <div className="bg-[#FFF1F0] p-3 rounded-full text-[#FF7A7A]">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-[#4A4A4A]">오늘의 태교 미션 완수! 🌸</h4>
            <p className="text-xs text-[#8B8B8B] line-clamp-1">{recentCompletedTaskTitle}</p>
            <span className="text-[11px] font-bold text-[#FF7A7A]">
               소중한 소감이 아카이브에 등록되었어요 💕
            </span>
          </div>
          <button onClick={() => setShowConfetti(false)} className="text-[#8B8B8B] hover:text-[#FF9A8B] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 🌸 Custom Non-Blocking Action Toast Panel */}
      {toastMsg && (
        <div id="general-toast" className={`fixed z-55 top-6 left-1/2 -translate-x-1/2 bg-white/95 border ${toastMsg.type === "warning" ? "border-amber-200" : "border-[#FFE4E1]"} shadow-[0_8px_30px_rgba(255,154,139,0.2)] rounded-[24px] p-5 w-[90%] max-w-sm flex items-center space-x-4 animate-bounce-subtle`}>
          <div className={`p-3 rounded-full ${toastMsg.type === "warning" ? "bg-amber-50 text-amber-500" : "bg-[#FFF1F0] text-[#FF7A7A]"}`}>
            {toastMsg.type === "warning" ? <Info className="w-6 h-6 animate-pulse" /> : <Sparkle className="w-6 h-6 animate-pulse" />}
          </div>
          <div className="flex-1 text-left">
            <h4 className="text-sm font-bold text-[#4A4A4A]">{toastMsg.title}</h4>
            <p className="text-xs text-[#8B8B8B] leading-relaxed mt-0.5">{toastMsg.body}</p>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-[#8B8B8B] hover:text-[#FF9A8B] transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🌸 [SCREEN 1] INITIAL INTRO & SPLASH SCREEN               */}
      {/* ========================================================= */}
      {!isStarted ? (
        <div id="intro-screen" className="relative min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          
          {/* Sweet visual halo backgrounds */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-[#FFE4E1]/40 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-[#FFF9F5]/85 rounded-full blur-3xl -z-10 animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

          <div className="max-w-md w-full flex flex-col items-center">
            
            {/* Animated growing sprout */}
            <div className="w-24 h-24 bg-gradient-to-br from-[#FFD1D1] to-[#FFE4E1] p-1 shadow-[0_20px_50px_rgba(255,154,139,0.3)] rounded-full flex items-center justify-center mb-8 animate-bounce-subtle">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <Baby className="w-10 h-10 text-[#FF9A8B]" />
              </div>
            </div>

            {/* Application Name with rounded sweet Arial Rounded MT Bold visual font */}
            <h1 className="text-6xl md:text-7xl font-bold tracking-tighter text-[#FF9A8B] mb-2 select-none" style={{ fontFamily: "'Arial Rounded MT Bold', 'Helvetica Rounded', sans-serif" }}>
              꿈틀
            </h1>
            
            <p className="text-[#8B8B8B] font-medium tracking-wide mb-12 px-6 max-w-sm">
              매일의 사랑과 실천을 기록하고, AI와 함께 세상에서 가장 예쁜 아기 얼굴을 그려가는 맞춤형 태교 공감 가이드
            </p>

            {/* Clicking started reveals main workspace */}
            <button
              id="start-button"
              onClick={() => setIsStarted(true)}
              className="group cursor-pointer bg-[#FF9A8B] text-white font-bold text-lg px-12 py-4 rounded-full shadow-lg shadow-[#FF9A8B]/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-3 animate-pulse-slow"
            >
              <span>시작하기</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="mt-16 text-[#BAA39B] font-mono text-[11px] bg-white rounded-full border border-[#FFF0F0] px-4 py-2 shadow-sm">
              Kkumteul Prenatal Curation Platform v1.2
            </div>
          </div>
        </div>
      ) : (

        // =========================================================
        // 🌸 [SCREEN 2] FULL-STACK INTERACTIVE DASHBOARD             
        // =========================================================
        <div id="main-dashboard" className="max-w-5xl mx-auto px-4 py-6 md:py-8 pb-32 flex flex-col min-h-screen">
          
          {/* 👑 HEADER BAR */}
          <header className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 pb-6 border-b border-[#FEE2E2]">
            
            {/* Logo and Tag */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("home")}>
              <div className="w-10 h-10 bg-gradient-to-br from-[#FFD1D1] to-[#FFE4E1] rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white text-xl font-bold font-sans" style={{ fontFamily: "'Arial Rounded MT Bold', sans-serif" }}>꿈</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tighter text-[#FF9A8B]" style={{ fontFamily: "'Arial Rounded MT Bold', 'Helvetica Rounded', sans-serif" }}>
                  꿈틀
                </h2>
                <p className="text-[10px] text-[#FFB0A6] font-medium tracking-widest mt-[-2px]">PRENATAL COMPANION</p>
              </div>
            </div>

            {/* Status indicators (Week, Nickname, Point counters) */}
            <div className="flex items-center space-x-3 select-none">
              
              {/* Weekly Indicator */}
              <div className="bg-white/80 border border-[#FFE4E1] flex items-center px-4 py-2 rounded-full">
                <Calendar className="w-4 h-4 text-[#FF9A8B] mr-2" />
                <span className="text-xs text-[#FF9A8B] font-bold whitespace-nowrap">임신 {userStats.gestationalWeek}주차</span>
              </div>

              {/* Back to Home Button */}
              <button 
                onClick={() => {
                  if (confirm("임신 초기 화면으로 돌아가시겠습니까?")) {
                    setIsStarted(false);
                  }
                }}
                className="p-2 border border-[#FEE2E2] text-[#8B8B8B] hover:text-[#FF9A8B] rounded-full hover:bg-white transition-colors"
                title="처음 화면으로"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </header>


          {/* 💎 PRIMARY MAIN LAYOUT BENTO GRID */}
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
            
            {/* 🧭 NAVIGATION FIXED BOTTOM CAPSULE BAR */}
            <nav id="viewport-nav" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92%] sm:w-[85%] max-w-md bg-white/90 backdrop-blur-md px-3.5 py-2.5 rounded-[24px] border border-[#FFE4E1] shadow-[0_12px_40px_rgba(255,154,139,0.22)] flex gap-2 justify-around">
              <button
                onClick={() => setActiveTab("curation")}
                className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2.5 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === "curation"
                    ? "bg-[#FFF1F0] text-[#FF7A7A] border border-[#FFD1D1] shadow-xs"
                    : "text-[#8B8B8B] hover:bg-[#FFF9F5] border border-transparent"
                }`}
              >
                <Compass className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
                <span>태교 미션</span>
              </button>

              <button
                onClick={() => setActiveTab("home")}
                className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2.5 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === "home"
                    ? "bg-[#FFF1F0] text-[#FF7A7A] border border-[#FFD1D1] shadow-xs"
                    : "text-[#8B8B8B] hover:bg-[#FFF9F5] border border-transparent"
                }`}
              >
                <Baby className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
                <span>아기방 (홈)</span>
              </button>

              <button
                onClick={() => setActiveTab("diary")}
                className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2.5 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === "diary"
                    ? "bg-[#FFF1F0] text-[#FF7A7A] border border-[#FFD1D1] shadow-xs"
                    : "text-[#8B8B8B] hover:bg-[#FFF9F5] border border-transparent"
                }`}
              >
                <Calendar className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
                <span>기록 캘린더</span>
              </button>
            </nav>

            {/* ========================================================= */}
            {/* 👶 HOME VIEW (Main Baby Face Visualization & Interactive Chat) */}
            {/* ========================================================= */}
            <div className="lg:col-span-12 w-full space-y-6">
              
              {activeTab === "home" && (
                <>
                  {/* 📅 WEEK SELECTION HUB (Changes the entire developmental guide dynamically) */}
                  <section id="week-selector" className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)] border border-[#FFF0F0] mb-6 text-left">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 px-1 gap-1">
                      <h3 className="text-sm font-bold text-[#4A4A4A] flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-[#FF9A8B]" />
                        <span>주차별 발달 단계 설정하기</span>
                      </h3>
                      <p className="text-[11px] text-[#8B8B8B]">주차를 선택하면 태아 발달 특성과 일일 미션이 달라집니다</p>
                    </div>
                    
                    {/* Responsive Scrollable Pill lists */}
                    <div className="flex space-x-2 overflow-x-auto pb-2 snap-x">
                      {[4, 8, 12, 16, 20, 24, 28, 32, 36, 40].map((wk) => {
                        const isSelected = userStats.gestationalWeek === wk;
                        return (
                          <button
                            key={wk}
                            onClick={() => setUserStats(prev => ({ ...prev, gestationalWeek: wk }))}
                            className={`snap-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shrink-0 cursor-pointer ${
                              isSelected
                                ? "bg-[#FF9A8B] text-white shadow-lg shadow-[#FF9A8B]/30 animate-pulse-slow"
                                : "bg-[#FFF9F5] text-[#8B8B8B] border border-[#FFE4E1] hover:text-[#FF9A8B] hover:bg-white"
                            }`}
                          >
                            임신 {wk}주
                          </button>
                        );
                      })}
                    </div>

                    {/* Weekly Fact Board */}
                    <div className="mt-4 pt-4 border-t border-[#FEE2E2] grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FFF9F5] p-4 rounded-2xl border border-[#FFE4E1]">
                      <div className="md:col-span-2">
                        <span className="text-[10px] uppercase font-bold text-[#FF9A8B] bg-white px-2 py-0.5 rounded-full border border-[#FF9A8B]">Weekly Milestone {currentWeekData.week}주</span>
                        <h4 className="text-base font-extrabold text-[#4A4A4A] mt-1.5 flex items-center gap-1">
                          <span className="text-xs sm:text-sm">👶 우리 아기 크기:</span>
                          <span className="text-[#FF9A8B] font-bold">{currentWeekData.babyName}</span>
                          <span className="text-[#8B8B8B] text-[11px] sm:text-xs font-normal">({currentWeekData.babySize} / {currentWeekData.babyWeight})</span>
                        </h4>
                        <p className="text-xs text-[#4A4A4A] leading-relaxed mt-2 bg-white/50 p-2.5 rounded-lg border border-[#FFE4E1]">
                          {currentWeekData.babyStatus}
                        </p>
                      </div>
                      <div className="border-l border-[#FFE4E1] pl-0 md:pl-4 flex flex-col justify-between">
                        <div>
                          <h5 className="text-[11px] font-bold text-[#8B8B8B]">산모의 신체 변화 & 미션</h5>
                          <p className="text-xs text-[#4A4A4A] leading-snug mt-1">
                            {currentWeekData.motherStatus}
                          </p>
                        </div>
                        <div className="text-[11px] italic text-[#FF9A8B] font-medium mt-3 font-sans">
                          "{currentWeekData.quote}"
                        </div>
                      </div>
                    </div>
                  </section>

                  <div id="home_viewport" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  
                  {/* Left Column: Baby Drawing Studio Frame & Inventory */}
                  <div className="bg-white border border-[#FFE4E1]/80 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)] relative overflow-hidden flex flex-col items-center">
                    
                    {/* Glowing nursery light */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFE4E1]/20 rounded-full blur-2xl"></div>

                    <div className="w-full text-center mb-4">
                      <span className="text-[10px] font-bold text-[#FF9A8B] uppercase tracking-widest bg-[#FFF1F0] border border-[#FFD1D1] px-3 py-1 rounded-full">
                        MY KKUMTEUL PORTRAIT
                      </span>
                      <h3 className="text-xl font-bold text-[#4A4A4A] mt-2">꿈틀이의 아늑한 보금자리</h3>
                    </div>

                    {/* Check if baby face is generated either via custom AI or profile presets */}
                    {!babyProfile ? (
                      <div id="setup-baby-studio" className="w-full space-y-4">
                        <div className="border-2 border-dashed border-[#FFE4E1] rounded-2xl p-6 text-center bg-[#FFF9F5]">
                          <Baby className="w-12 h-12 text-[#FF9A8B] mx-auto mb-3 animate-pulse" />
                          <h4 className="text-sm font-bold text-[#4A4A4A]">아직 상상속 아기 얼굴이 그려지지 않았어요</h4>
                          <p className="text-xs text-[#8B8B8B] mt-1.5 leading-relaxed">
                            부모인 산모와 남편의 사진정보 혹은 외모 특징을 입력해서 맞춤 AI 생성을 시작하세요!
                          </p>
                        </div>

                        {/* Presets shortcut buttons for quick testing with high fidelity */}
                        <div className="bg-gradient-to-br from-[#FFF1F0] to-[#FFF9F5] p-3 rounded-2xl border border-[#FFE4E1] text-center">
                          <span className="text-xs font-bold text-[#FF7A7A] block mb-2">⚡️ 빠른 데모 테스트 선택</span>
                          <div className="flex justify-center gap-2">
                            <button 
                              onClick={() => applyPresetParentsDetails("styleA")}
                              className="px-3 py-1.5 bg-white border border-[#FFE4E1] hover:border-[#FF9A8B] hover:text-[#FF9A8B] text-[11px] font-bold text-[#4A4A4A] rounded-lg shadow-sm active:scale-95 transition-all"
                            >
                              부부 타입 A (안경아빠 + 단발엄마)
                            </button>
                            <button 
                              onClick={() => applyPresetParentsDetails("styleB")}
                              className="px-3 py-1.5 bg-white border border-[#FFE4E1] hover:border-[#FF9A8B] hover:text-[#FF9A8B] text-[11px] font-bold text-[#4A4A4A] rounded-lg shadow-sm active:scale-95 transition-all"
                            >
                              부부 타입 B (스포츠아빠 + 곱슬엄마)
                            </button>
                          </div>
                        </div>

                        {/* Mother/Father file uploads */}
                        <div className="grid grid-cols-2 gap-3">
                          
                          {/* Mom section */}
                          <div 
                            className={`relative border-2 border-dashed rounded-xl p-3 text-center transition-all ${
                              dragActiveRole === 'mother' ? 'border-[#FF9A8B] bg-[#FFF1F0]/40' : 'border-[#FFE4E1] bg-white hover:bg-[#FFF9F5]'
                            }`}
                            onDragOver={(e) => handleDragOver(e, 'mother')}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, 'mother')}
                          >
                            <input 
                              type="file" 
                              accept="image/*"
                              id="mom-input-file"
                              className="hidden" 
                              onChange={(e) => handleFileChange(e, 'mother')} 
                            />
                            <label htmlFor="mom-input-file" className="cursor-pointer block">
                              {motherPhoto ? (
                                <div className="space-y-1">
                                  <div className="w-12 h-12 rounded-full mx-auto bg-[#FFF1F0] flex items-center justify-center text-[#FF9A8B] text-lg font-bold">👩</div>
                                  <span className="text-[10px] text-emerald-600 font-bold block truncate">사진 입력완료</span>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <Upload className="w-5 h-5 text-[#8B8B8B] mx-auto" />
                                  <span className="text-[10px] text-[#8B8B8B] font-bold block">엄마 사진 업로드</span>
                                </div>
                              )}
                            </label>
                          </div>

                          {/* Dad section */}
                          <div 
                            className={`relative border-2 border-dashed rounded-xl p-3 text-center transition-all ${
                              dragActiveRole === 'father' ? 'border-[#FF9A8B] bg-[#FFF1F0]/40' : 'border-[#FFE4E1] bg-white hover:bg-[#FFF9F5]'
                            }`}
                            onDragOver={(e) => handleDragOver(e, 'father')}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, 'father')}
                          >
                            <input 
                              type="file" 
                              accept="image/*"
                              id="dad-input-file"
                              className="hidden" 
                              onChange={(e) => handleFileChange(e, 'father')} 
                            />
                            <label htmlFor="dad-input-file" className="cursor-pointer block">
                              {fatherPhoto ? (
                                <div className="space-y-1">
                                  <div className="w-12 h-12 rounded-full mx-auto bg-[#FFF1F0] flex items-center justify-center text-[#8B8B8B] text-lg font-bold">👨</div>
                                  <span className="text-[10px] text-emerald-600 font-bold block truncate">사진 입력완료</span>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <Upload className="w-5 h-5 text-[#8B8B8B] mx-auto" />
                                  <span className="text-[10px] text-[#8B8B8B] font-bold block">아빠 사진 업로드</span>
                                </div>
                              )}
                            </label>
                          </div>

                        </div>

                        {/* Mother Feature Words */}
                        <div className="space-y-2.5">
                          <div>
                            <label className="text-xs font-bold text-[#8B8B8B] block mb-1">엄마의 외모 특징 묘사</label>
                            <input 
                              type="text"
                              value={motherTraits}
                              onChange={(e) => setMotherTraits(e.target.value)}
                              placeholder="예: 큰 쌍꺼풀, 둥근 얼굴형, 도톰한 입술"
                              className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-2xl px-3 py-2 text-xs outline-none bg-white text-[#4A4A4A] shadow-sm transition-all shadow-[#FFF1F0]"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-[#8B8B8B] block mb-1">아빠의 외모 특징 묘사</label>
                            <input 
                              type="text"
                              value={fatherTraits}
                              onChange={(e) => setFatherTraits(e.target.value)}
                              placeholder="예: 짙은 눈썹, 오뚝하고 높은 가을 콧대"
                              className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-2xl px-3 py-2 text-xs outline-none bg-white text-[#4A4A4A] shadow-sm transition-all shadow-[#FFF1F0]"
                            />
                          </div>
                        </div>

                        {/* Gene customization controllers */}
                        <div className="bg-[#FFF9F5] p-3 rounded-2xl space-y-2 border border-[#FFE4E1]">
                          <span className="text-[11px] font-bold text-[#BAA39B] block mb-1">🎨 유전 아기 스타일 세부 코딩</span>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-[10px] text-[#8B8B8B]">눈 모양</span>
                              <select 
                                value={selectedEyes} 
                                onChange={(e) => setSelectedEyes(e.target.value)}
                                className="w-full mt-1 border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-lg p-1.5 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="big">초롱초롱한 큰 눈</option>
                                <option value="wink">귀여운 눈웃음/윙크</option>
                              </select>
                            </div>

                            <div>
                              <span className="text-[10px] text-[#8B8B8B]">머리숱</span>
                              <select 
                                value={selectedHair} 
                                onChange={(e) => setSelectedHair(e.target.value)}
                                className="w-full mt-1 border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-lg p-1.5 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="curly">앙증맞은 반곱슬</option>
                                <option value="straight">부드러운 생머리</option>
                              </select>
                            </div>

                            <div>
                              <span className="text-[10px] text-[#8B8B8B]">볼살</span>
                              <select 
                                value={selectedCheeks} 
                                onChange={(e) => setSelectedCheeks(e.target.value)}
                                className="w-full mt-1 border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-lg p-1.5 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="rosy">핑크빛 보송볼</option>
                                <option value="soft">통통한 모찌볼</option>
                              </select>
                            </div>

                            <div>
                              <span className="text-[10px] text-[#8B8B8B]">행복 옷방</span>
                              <select 
                                value={selectedHatColor} 
                                onChange={(e) => setSelectedHatColor(e.target.value)}
                                className="w-full mt-1 border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-lg p-1.5 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="pink">딸기라떼 핑크</option>
                                <option value="blue">하늘바다 블루</option>
                                <option value="yellow">햇살바나나 옐로우</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Imagine Baby Action trigger button */}
                        <button
                          onClick={generateBabyFace}
                          disabled={isGenerating}
                          className="w-full bg-[#FF9A8B] text-white font-bold text-sm py-3.5 px-4 rounded-full shadow-lg shadow-[#FF9A8B]/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>우리아이 얼굴 그리기 (상상하기) ✨</span>
                        </button>
                      </div>
                    ) : (
                      
                      // 🏠 Center 배치된 아기 프로필 (Visual placement requested)
                      <div id="baby-nursery-visual" className="w-full flex flex-col items-center">
                        
                        {/* Elegant interactive container matching "중앙에 배치" mandate */}
                        <div className="relative w-64 h-64 md:w-72 md:h-72 aspect-square bg-gradient-to-br from-[#FFD1D1] to-[#FFE4E1] rounded-full border-[8px] border-white shadow-[0_20px_50px_rgba(255,154,139,0.3)] flex items-center justify-center overflow-hidden mb-4 p-1.5 animate-bounce-subtle">
                          
                          <img 
                            src={babyProfile.babyImage} 
                            alt="AI Generated Baby Face" 
                            className="w-full h-full object-cover rounded-full"
                            referrerPolicy="no-referrer"
                          />

                          {/* Interactive virtual accessory items unlocked by completed missions (reflection-based) */}
                          {archivedReflections.length >= 5 && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-2xl animate-spin-slow bg-white/40 backdrop-blur-[2px] rounded-full p-1" title="회전 모빌 적용중 (미션 5회 달성!)">🌌</div>
                          )}
                          {archivedReflections.length >= 3 && (
                            <div className="absolute bottom-4 left-4 text-3xl animate-bounce" style={{ animationDuration: '2.5s' }} title="아기 딸랑이 (미션 3회 달성!)">🧸</div>
                          )}
                          {archivedReflections.length >= 1 && (
                            <div className="absolute bottom-4 right-4 text-3xl animate-pulse" title="애착인형 (미션 1회 달성!)">🐰</div>
                          )}
                        </div>

                        {/* Interactive Reset / Upgrade options */}
                        <div className="flex justify-center mb-4">
                          <button
                            onClick={handleResetBaby}
                            className="flex items-center gap-1.5 text-[11px] text-[#8B8B8B] hover:text-[#FF7A7A] hover:bg-[#FFF1F0] px-3.5 py-1.5 rounded-full border border-[#FFE4E1] transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>부모 특징 재설정</span>
                          </button>
                        </div>

                        {/* AI Genetic Analysis details pane */}
                        <div className="bg-gradient-to-br from-[#FFF1F0] to-[#FFF9F5] p-4 rounded-[24px] border border-[#FFE4E1] text-center text-xs text-[#4A4A4A] space-y-2 leading-relaxed max-w-sm">
                          <span className="font-extrabold text-[#FF7A7A] flex items-center justify-center gap-1">
                            <Sparkle className="w-3.5 h-3.5" />
                            <span>유전적 특징 종합 분석결과</span>
                          </span>
                          <p className="font-medium text-[#4A4A4A]">{babyProfile.explanation}</p>
                          <span className="text-[10px] text-[#BAA39B] block mt-1.5">
                            {babyProfile.usedAiImage 
                              ? "✨ Google Imagen AI를 사용해 실시간 분석을 거쳐 탄생한 얼굴입니다" 
                              : "✨ 맞춤 생성 벡터 드로잉 모델을 바탕으로 제작되었습니다"}
                          </span>
                        </div>

                        {/* Display milestones & unlocked toys inside Kkumteul's nursery room */}
                        <div className="mt-5 w-full bg-white p-5 rounded-[24px] border border-[#FFE4E1]">
                          <span className="text-xs font-bold text-[#4A4A4A] block mb-2 text-left flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#FF9A8B]" />
                            <span>아기방 자동 장식 현황 (미션 완료 기준)</span>
                          </span>
                          <p className="text-[10px] text-[#8B8B8B] text-left leading-normal mb-3">
                            주어지는 태교 미션을 열심히 수행하고 소감을 작성하여 완료하면 아기방에 특별한 소품들이 자동으로 기증되어 채워집니다! 💕
                          </p>
                          
                          {/* Progress Bar */}
                          <div className="w-full bg-[#FFF9F5] rounded-full h-2 mb-3.5 border border-[#FFE4E1] overflow-hidden">
                            <div 
                              className="bg-gradient-to-r from-[#FFD1D1] to-[#FF9A8B] h-full transition-all duration-500" 
                              style={{ width: `${Math.min((archivedReflections.length / 5) * 100, 100)}%` }}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-[10px]">
                            <div className={`p-2 rounded-xl text-center border transition-all ${archivedReflections.length >= 1 ? "bg-[#FFF1F0] border-[#FFD1D1] text-[#FF7A7A] scale-105 shadow-sm" : "bg-[#FFF9F5] border-[#FFE4E1] text-[#BAA39B] opacity-60"}`}>
                              <span className="text-xl block">🐰</span>
                              <span className="font-bold block tracking-tighter">애착인형 (미션 1회)</span>
                              <span className="block text-[8px] font-semibold mt-0.5">{archivedReflections.length >= 1 ? "획득 완료!" : "잠금 상태"}</span>
                            </div>
                            <div className={`p-2 rounded-xl text-center border transition-all ${archivedReflections.length >= 3 ? "bg-[#FFF1F0] border-[#FFD1D1] text-[#FF7A7A] scale-105 shadow-sm" : "bg-[#FFF9F5] border-[#FFE4E1] text-[#BAA39B] opacity-60"}`}>
                              <span className="text-xl block">🧸</span>
                              <span className="font-bold block tracking-tighter">아기딸랑이 (미션 3회)</span>
                              <span className="block text-[8px] font-semibold mt-0.5">{archivedReflections.length >= 3 ? "획득 완료!" : "잠금 상태"}</span>
                            </div>
                            <div className={`p-2 rounded-xl text-center border transition-all ${archivedReflections.length >= 5 ? "bg-[#FFF1F0] border-[#FFD1D1] text-[#FF7A7A] scale-105 shadow-sm" : "bg-[#FFF9F5] border-[#FFE4E1] text-[#BAA39B] opacity-60"}`}>
                              <span className="text-xl block">🌌</span>
                              <span className="font-bold block tracking-tighter">회전모빌 (미션 5회)</span>
                              <span className="block text-[8px] font-semibold mt-0.5">{archivedReflections.length >= 5 ? "획득 완료!" : "잠금 상태"}</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}

                    {/* Image Generation Loader overlay */}
                    {isGenerating && (
                      <div className="absolute inset-0 bg-white/95 z-30 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
                        <div className="w-16 h-16 relative mb-6">
                          <div className="absolute inset-0 border-4 border-[#FFF1F0] rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-t-[#FF9A8B] rounded-full animate-spin"></div>
                          <Baby className="w-8 h-8 text-[#FF9A8B] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
                        </div>
                        <h4 className="text-base font-extrabold text-[#4A4A4A] mb-2">우리들의 아이 상상하는 중 🔮</h4>
                        <p className="text-xs text-[#8B8B8B] max-w-xs leading-relaxed animate-pulse">
                          {loadingMessages[loadingStep]}
                        </p>
                      </div>
                    )}

                  </div>

                  {/* Right Column: Heartwarming AI Communion Chat with the Baby */}
                  <div className="bg-white border border-[#FFE4E1]/80 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)] flex flex-col h-[520px]">
                    
                    <div className="flex items-center justify-between pb-3 border-b border-[#FEE2E2]">
                      <div>
                        <h3 className="text-base font-bold text-[#4A4A4A] flex items-center gap-1.5">
                          <MessageSquare className="w-4 h-4 text-[#FF9A8B]" />
                          <span>꿈틀이와의 배꼽 교감 대화</span>
                        </h3>
                        <p className="text-[11px] text-[#8B8B8B]">배 속 아기에게 다정한 말을 걸어 보세요</p>
                      </div>
                      
                      <button 
                        onClick={clearChats}
                        className="text-[11px] text-[#8B8B8B] hover:text-[#FF7A7A] bg-[#FFF9F5] hover:bg-[#FFF1F0] border border-[#FFE4E1] px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
                        title="기록 지우기"
                      >
                        기록 삭제
                      </button>
                    </div>

                    {/* Render messages */}
                    <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1 chat-box-panel">
                      {chatMessages.map((msg) => {
                        const isBaby = msg.sender === "baby";
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex flex-col ${isBaby ? "items-start" : "items-end"}`}
                          >
                            <span className="text-[10px] text-[#BAA39B] mb-1 font-mono px-1">
                              {isBaby ? "👶 꿈틀이" : "👨‍👩‍👦 부부"}
                            </span>
                            
                            <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                              isBaby 
                                ? "bg-[#FFF1F0] text-[#4A4A4A] rounded-tl-none border border-[#FFE4E1]" 
                               : "bg-[#FF9A8B] text-white rounded-tr-none shadow-sm shadow-[#FF9A8B]/15"
                            }`}>
                              {msg.text}
                            </div>
                            
                            <span className="text-[9px] text-[#BAA39B] mt-0.5 font-mono px-1">
                              {msg.timestamp}
                            </span>
                          </div>
                        );
                      })}

                      {isChatSending && (
                        <div className="flex flex-col items-start animate-pulse">
                          <span className="text-[10px] text-[#BAA39B] mb-1 font-mono">👶 꿈틀이가 자라며 쓰는 중...</span>
                          <div className="bg-[#FFF9F5] border border-[#FFE4E1] rounded-2xl rounded-tl-none px-4 py-2 text-xs text-[#8B8B8B]">
                            꼬물꼬물 답장을 구상하고 있어요... 💕
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Preset communication buttons for quick clicking */}
                    <div className="py-2 flex gap-1.5 overflow-x-auto border-t border-[#FEE2E2] mt-1 select-none">
                      <button 
                        onClick={() => sendMessageToBaby("꿈틀아 좋은 아침이야! 오늘도 건강하게 지내자 💕")}
                        className="text-[10px] text-[#8B8B8B] hover:text-[#FF9A8B] bg-[#FFF9F5] hover:bg-white border border-[#FFE4E1] py-1 px-3 rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        🌞 아침인사
                      </button>
                      <button 
                        onClick={() => sendMessageToBaby("엄마 배 뭉치는데 꿈틀이 괜찮니? 늘 사랑해 ❤️")}
                        className="text-[10px] text-[#8B8B8B] hover:text-[#FF9A8B] bg-[#FFF9F5] hover:bg-white border border-[#FFE4E1] py-1 px-3 rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        🤰 괜찮니?
                      </button>
                      <button 
                        onClick={() => sendMessageToBaby("오늘 아빠가 맛있는 영양 과일이랑 고기 구워줬어! 🍖🍎")}
                        className="text-[10px] text-[#8B8B8B] hover:text-[#FF9A8B] bg-[#FFF9F5] hover:bg-white border border-[#FFE4E1] py-1 px-3 rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        🍎 맛난 밥
                      </button>
                      <button 
                        onClick={() => sendMessageToBaby("꿈틀아 예쁜 클래식 연주 들려줄게, 다정하게 들어줘 🎶")}
                        className="text-[10px] text-[#8B8B8B] hover:text-[#FF9A8B] bg-[#FFF9F5] hover:bg-white border border-[#FFE4E1] py-1 px-3 rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        🎶 음악 감상
                      </button>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#FEE2E2]">
                      <input 
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessageToBaby()}
                        placeholder="배 속에 자라는 아기에게 부드러운 말을 전해보세요..."
                        className="flex-1 outline-none text-xs border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-2xl px-3.5 py-3 bg-white text-[#4A4A4A] shadow-sm transition-all shadow-[#FFF1F0]"
                        disabled={isChatSending}
                      />
                      <button
                        onClick={() => sendMessageToBaby()}
                        disabled={isChatSending || !chatInput.trim()}
                        className="bg-[#FF9A8B] hover:bg-[#FF8A7A] text-white font-bold text-xs px-5 py-3 rounded-2xl cursor-pointer disabled:opacity-50 hover:shadow-md transition-all shadow-[#FF9A8B]/10"
                      >
                        전송
                      </button>
                    </div>

                  </div>

                </div>
                </>
              )}

              {/* ========================================================= */}
              {/* 🧭 CURATION VIEW (Comprehensive Guideline lists & Rewards) */}
              {/* ========================================================= */}
              {activeTab === "curation" && (
                <div id="curation_viewport" className="space-y-6">
                  
                  {/* Curation Guide Title Block */}
                  <div className="bg-white border border-[#FFE4E1]/80 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)]">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#FF9A8B] uppercase tracking-widest bg-[#FFF1F0] border border-[#FFD1D1] px-3 py-1 rounded-full">
                          PRENATAL THERAPY CASTING
                        </span>
                        <h3 className="text-2xl font-bold text-[#4A4A4A] mt-2">
                          임신 {userStats.gestationalWeek}주차 오늘의 맞춤형 태교 실천
                        </h3>
                        <p className="text-xs text-[#8B8B8B] mt-1">
                          검증된 과학적 정서 태교 가이드라인입니다. 실천 완료 시마다 소중한 <b>태교 포인트</b> 보상을 드립니다!
                        </p>
                      </div>
                    </div>


                    {/* Audio Prenatal Helper embedded element */}
                    <div className="mt-6 bg-gradient-to-br from-[#FFF1F0] to-[#FFF9F5] rounded-[24px] p-5 border border-[#FFE4E1]">
                      
                      <div className="flex items-center justify-between col-span-1 border-b border-[#FEE2E2] pb-3 mb-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#FFF1F0] flex items-center justify-center text-[#FF9A8B]">
                            <Music className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-[#4A4A4A]">소리 태교 플레이어</h4>
                            <p className="text-[10px] text-[#8B8B8B]">양수를 통해 아기 청각 세포에 편안하게 전하는 명상 사운드</p>
                          </div>
                        </div>

                        {/* Player control button */}
                        <button
                          onClick={toggleSoundPlay}
                          className="px-4 py-2 bg-[#FF9A8B] hover:bg-[#FF8A7A] text-white font-bold text-xs rounded-full shadow-md active:scale-95 transition-all flex items-center space-x-1 cursor-pointer"
                        >
                          {isPlayingMusic ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlayingMusic ? "일시정지" : "들려주기"}</span>
                        </button>
                      </div>

                      {/* Sound choices */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        {[
                          { key: "nature_forest", label: "숲속 지저귀는 새소리 (자연음)" },
                          { key: "heartbeat_womb", label: "자궁 내 양수 박동음 (안정감)" },
                          { key: "classical_lullaby", label: "오르골 클래식 자장가 (청각발달)" }
                        ].map(item => {
                          const isActive = selectedSound === item.key;
                          return (
                            <button
                              key={item.key}
                              onClick={() => playSoundEffect(item.key)}
                              className={`p-2 rounded-xl text-left border flex items-center justify-between transition-all cursor-pointer ${
                                isActive 
                                  ? "bg-white border-[#FF9A8B] text-[#FF9A8B] font-bold shadow-sm" 
                                  : "bg-white hover:bg-[#FFF9F5] border-[#FFE4E1] text-[#8B8B8B]"
                              }`}
                            >
                              <span>{item.label}</span>
                              {isActive && isPlayingMusic && (
                                <span className="flex space-x-0.5 items-end h-2.5">
                                  <span className="w-0.5 bg-[#FF9A8B] rounded animate-pulse" style={{ height: '100%' }}></span>
                                  <span className="w-0.5 bg-[#FF9A8B] rounded animate-pulse" style={{ height: '60%', animationDelay: '0.2s' }}></span>
                                  <span className="w-0.5 bg-[#FF9A8B] rounded animate-pulse" style={{ height: '80%', animationDelay: '0.4s' }}></span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                    </div>

                  </div>

                  {/* Curation Bento Grid list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentWeekData.tasks.map((task) => {
                      const isCompletedToday = userStats.completedTasks.includes(task.id);
                      
                      // Highlight matching icons
                      const getTaskIcon = (cat: string) => {
                        switch (cat) {
                          case "audio": return <Music className="w-5 h-5 text-[#FF9A8B] animate-pulse-slow" />;
                          case "physical": return <Activity className="w-5 h-5 text-emerald-500" />;
                          case "mind": return <Heart className="w-5 h-5 text-[#FF7A7A]" />;
                          case "nutrition": return <Compass className="w-5 h-5 text-amber-500" />;
                          default: return <Sparkle className="w-5 h-5 text-amber-400" />;
                        }
                      };

                      const getCatLabel = (cat: string) => {
                        switch (cat) {
                          case "audio": return "소리 태교 • 청각 발달";
                          case "physical": return "행동 태교 • 신체 순환";
                          case "mind": return "마음 태교 • 정서 명상";
                          case "nutrition": return "영양 태교 • 영양 섭취";
                          default: return "임신 웰빙";
                        }
                      };

                      return (
                        <div 
                          key={task.id} 
                          className={`bg-white border rounded-[24px] p-5 shadow-[0_8px_30px_rgba(255,228,225,0.1)] hover:shadow-md transition-all flex flex-col justify-between ${
                            isCompletedToday ? "border-[#A7F3D0] bg-[#ECFDF5] opacity-80" : "border-[#FFE4E1]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2.5">
                              <span className="text-[10px] font-bold text-[#BAA39B] uppercase font-mono">
                                {getCatLabel(task.category)}
                              </span>
                              <span className="text-[10px] font-bold text-[#FF7A7A] bg-[#FFF1F0] px-2.5 py-0.5 rounded-full border border-[#FFE4E1]">
                                ✨ 추천 미션
                              </span>
                            </div>

                            <div className="flex gap-3">
                              <div className="bg-[#FFF9F5] p-2.5 h-fit rounded-xl border border-[#FFE4E1] shrink-0">
                                {getTaskIcon(task.category)}
                              </div>
                              <div className="space-y-1 flex-1">
                                <h4 className={`text-sm font-bold ${isCompletedToday ? "text-[#BAA39B] line-through" : "text-[#4A4A4A]"}`}>
                                  {task.title}
                                </h4>
                                <p className="text-xs text-[#8B8B8B] leading-relaxed">
                                  {task.description}
                                </p>
                              </div>
                            </div>

                            {/* One-line reflection input or display */}
                            {isCompletedToday ? (
                              (() => {
                                const relRef = archivedReflections.find(r => r.taskId === task.id);
                                return relRef ? (
                                  <div className="mt-4 bg-[#F0FDF4] border border-emerald-200/60 p-3 rounded-2xl text-[11px] text-emerald-800 leading-relaxed text-left flex items-start gap-1.5 shadow-2xs">
                                    <span className="text-base select-none shrink-0" role="img">💝</span>
                                    <div className="flex-1">
                                      <span className="font-bold text-emerald-700 block text-[10px] mb-0.5">나의 태교 실천 소감:</span>
                                      <p className="italic">"{relRef.reflection}"</p>
                                    </div>
                                  </div>
                                ) : null;
                              })()
                            ) : (
                              <div className="mt-4 pt-3 border-t border-[#FFF5F5] space-y-1.5 text-left">
                                <label className="text-[10px] font-extrabold text-[#FF8A7A] block flex items-center gap-1">
                                  <span>✏️ 태교 한줄 소감 입력</span>
                                  <span className="text-[9px] font-normal text-[#8B8B8B]">(실천 완료의 필수 항목입니다!)</span>
                                </label>
                                <input 
                                  type="text"
                                  placeholder="미션을 수행하고 마음 깊이 느낀 행복감을 남겨보세요... 💕"
                                  value={taskReflectionsInput[task.id] || ""}
                                  onChange={(e) => setTaskReflectionsInput(prev => ({ ...prev, [task.id]: e.target.value }))}
                                  className="w-full text-xs font-sans text-[#4A4A4A] bg-white border border-[#FFE4E1] hover:border-[#FFD1D1] focus:border-[#FF9A8B] outline-none rounded-xl px-3 py-2 transition-all placeholder-[#BAA39B]/70 shadow-2xs"
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#FEE2E2] flex justify-end">
                            {isCompletedToday ? (
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 flex items-center gap-1">
                                <Check className="w-4 h-4" />
                                <span>오늘 실천 완료</span>
                              </span>
                            ) : (
                              <button
                                onClick={() => completeCurationTask(task)}
                                className="bg-[#FF9A8B] hover:bg-[#FF8A7A] text-white font-bold text-xs px-4 py-2 rounded-full active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#FF9A8B]/15"
                              >
                                <span>오늘의 실천 완료</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom milestone/diary log statistics panel */}
                  <div className="bg-white border border-[#FFE4E1] rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)]">
                    <h3 className="text-base font-bold text-[#4A4A4A] mb-3 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#FF9A8B]" />
                      <span>우리의 태교 다이어리 현황</span>
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                      <div className="bg-[#FFF9F5] p-4 rounded-2xl border border-[#FFE4E1]">
                        <span className="text-[#8B8B8B] block font-bold mb-1">총 달성 실천 개수</span>
                        <span className="text-xl font-black text-[#4A4A4A]">
                          {userStats.completedTasks.length} 개
                        </span>
                      </div>
                      
                      <div className="bg-[#FFF9F5] p-4 rounded-2xl border border-[#FFE4E1]">
                        <span className="text-[#8B8B8B] block font-bold mb-1">등록한 한줄 소감</span>
                        <span className="text-xl font-black text-[#FF7A7A]">
                          {archivedReflections.length} 개
                        </span>
                      </div>

                      <div className="bg-[#FFF9F5] p-4 rounded-2xl border border-[#FFE4E1]">
                        <span className="text-[#8B8B8B] block font-bold mb-1">작성한 태교 일기</span>
                        <span className="text-xl font-black text-[#FF8A7A]">
                          {Object.keys(diaries).length} 편
                        </span>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ========================================================= */}
              {/* 📅 DIARY VIEW (Prenatal Journal log & Month Calendar grid) */}
              {/* ========================================================= */}
              {activeTab === "diary" && (
                <div id="diary_viewport" className="space-y-6">
                  
                  {/* Page Title Board */}
                  <div className="bg-white border border-[#FFE4E1]/80 rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.2)]">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#FF9A8B] uppercase tracking-widest bg-[#FFF1F0] border border-[#FFD1D1] px-3 py-1 rounded-full">
                          PRENATAL JOURNAL & CALENDAR
                        </span>
                        <h3 className="text-2xl font-bold text-[#4A4A4A] mt-2">꿈틀이와 교감하는 태교 일지</h3>
                        <p className="text-xs text-[#8B8B8B] mt-1">
                          뱃속 아기에게 보내는 다정한 편지, 오늘의 몸과 마음 상태를 기록하고 캘린더를 통해 소중한 발자취를 되돌아보세요 💕
                        </p>
                      </div>

                      {/* Dynamic score summary block */}
                      <div className="bg-[#FF9A8B] rounded-2xl p-4 text-center text-white shrink-0 shadow-md">
                        <span className="text-[10px] tracking-wider uppercase font-bold block opacity-90">작성한 태교 일지</span>
                        <span className="text-2xl font-black block mt-1">{Object.keys(diaries).length} 편</span>
                      </div>
                    </div>
                  </div>

                  {/* Primary 2-column layout */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* LEFT COLUMN: Clean Monthly Calendar (7-cols) */}
                    <div className="md:col-span-7 bg-white border border-[#FFE4E1] rounded-[32px] p-6 shadow-sm">
                      
                      {/* Month Navigation Header */}
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#FEE2E2]">
                        <button 
                          onClick={prevMonth}
                          className="p-2 border border-[#FFE4E1] text-[#8B8B8B] hover:text-[#FF9A8B] hover:bg-[#FFF9F5] rounded-full transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        
                        <h4 className="text-lg font-black text-[#4A4A4A] font-sans">
                          {calendarYear}년 {calendarMonth + 1}월
                        </h4>

                        <button 
                          onClick={nextMonth}
                          className="p-2 border border-[#FFE4E1] text-[#8B8B8B] hover:text-[#FF9A8B] hover:bg-[#FFF9F5] rounded-full transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Days of the Week headers */}
                      <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[#8B8B8B] mb-2">
                        <div className="text-[#FF7A7A]">일</div>
                        <div>월</div>
                        <div>화</div>
                        <div>수</div>
                        <div>목</div>
                        <div>금</div>
                        <div className="text-blue-500">토</div>
                      </div>

                      {/* Gregorian Calendar Grid cells */}
                      <div className="grid grid-cols-7 gap-2">
                        {calendarCells.map((dayNum, cellIdx) => {
                          if (dayNum === null) {
                            return <div key={`empty-${cellIdx}`} className="aspect-square bg-transparent rounded-2xl" />;
                          }

                          const cellDateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                          const isCellSelected = cellDateStr === selectedCalendarDateStr;
                          const isCellToday = cellDateStr === getTodayDateString();
                          const cellDiary = diaries?.[cellDateStr];
                          const hasCompletedTasks = (userStats.completedHistory?.[cellDateStr]?.length ?? 0) > 0;

                          return (
                            <button
                              key={`day-${dayNum}`}
                              onClick={() => setSelectedCalendarDateStr(cellDateStr)}
                              className={`relative aspect-square rounded-2xl border flex flex-col justify-between p-1.5 transition-all outline-none text-left cursor-pointer ${
                                isCellSelected
                                  ? "bg-[#FFF1F0] border-[#FF9A8B] ring-2 ring-[#FF9A8B]/20 scale-105 shadow-sm"
                                  : isCellToday
                                    ? "bg-[#FFF9F5] border-[#FFD1D1] hover:bg-[#FFF1F0]/50"
                                    : "bg-[#FFF9F5]/30 border-[#FFE4E1] hover:bg-[#FFF9F5]"
                              }`}
                            >
                              {/* Day index */}
                              <span className={`text-[11px] font-bold ${
                                cellIdx % 7 === 0 
                                  ? "text-[#FF7A7A]" 
                                  : cellIdx % 7 === 6 
                                    ? "text-blue-500" 
                                    : "text-[#4A4A4A]"
                              }`}>
                                {dayNum}
                              </span>

                              {/* Micro indicators overlays inside cell */}
                              <div className="flex items-center gap-1 justify-end w-full">
                                {/* Task completed badge indicator */}
                                {hasCompletedTasks && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block" title="태교 미션 실천 완료!" />
                                )}
                                {/* Diary record badge indicator */}
                                {cellDiary && (
                                  <span className="text-[10px] shrink-0 select-none" title={`이날의 일기: ${cellDiary.title}`}>{cellDiary.mood || "💖"}</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Info legends detailing what indicators state */}
                      <div className="mt-6 pt-4 border-t border-[#FEE2E2] flex items-center justify-between text-[10px] text-[#8B8B8B]">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block animate-pulse" />
                          <span>초록 불: 오늘의 태교 미션 완수</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="text-xs">💖</span>
                          <span>기분 아이콘: 태교 일지 작성일</span>
                        </span>
                      </div>

                    </div>

                    {/* RIGHT COLUMN: Interactive Form & details viewer (5-cols) */}
                    <div className="md:col-span-5 bg-white border border-[#FFE4E1] rounded-[32px] p-6 shadow-sm min-h-[420px] transition-all">
                      
                      {/* Date details title */}
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#FF9A8B] bg-[#FFF1F0] px-3.5 py-1.5 rounded-full border border-[#FFF0F0] font-mono">
                          📅 {selectedCalendarDateStr} {selectedCalendarDateStr === getTodayDateString() ? "(오늘)" : ""}
                        </span>
                        
                        {diaries[selectedCalendarDateStr] && !isEditingDiary && (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setIsEditingDiary(true)}
                              className="p-1 px-2.5 rounded-full border border-[#FFE4E1] text-[10px] text-[#8B8B8B] hover:text-[#FF9A8B] hover:bg-[#FFF9F5] flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3 h-3" />
                              <span>수정</span>
                            </button>
                            <button
                              onClick={() => deleteDiaryEntry(selectedCalendarDateStr)}
                              className="p-1 px-2.5 rounded-full border border-[#FFE4E1] text-[10px] text-rose-500 hover:bg-rose-50 hover:border-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>삭제</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* View Mode */}
                      {diaries[selectedCalendarDateStr] && !isEditingDiary ? (
                        <div className="space-y-4 animate-fade-in">
                          {/* Title / Mood heading */}
                          <div className="space-y-1.5">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl select-none" role="img">{diaries[selectedCalendarDateStr].mood}</span>
                              <h4 className="text-base font-black text-[#4A4A4A] leading-snug break-all">
                                {diaries[selectedCalendarDateStr].title}
                              </h4>
                            </div>
                          </div>

                          {/* Status blocks */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-[#FFF9F5] border border-[#FFE4E1] rounded-2xl p-2.5 text-center text-[10px]">
                              <span className="text-[#8B8B8B] block font-bold mb-0.5">🤰 산모 신체 상태</span>
                              <span className="font-extrabold text-[#FF7A7A]">{diaries[selectedCalendarDateStr].motherStatus || "보통"}</span>
                            </div>
                            <div className="bg-[#FFF9F5] border border-[#FFE4E1] rounded-2xl p-2.5 text-center text-[10px]">
                              <span className="text-[#8B8B8B] block font-bold mb-0.5">👶 꿈틀이 태동 수치</span>
                              <span className="font-extrabold text-[#FF7A7A]">{diaries[selectedCalendarDateStr].babyStatus || "보통"}</span>
                            </div>
                          </div>

                          {/* Log / Letters text area */}
                          <div className="bg-[#FFF9F5]/40 border border-[#FFE4E1] rounded-[24px] p-4.5">
                            <span className="text-[9px] uppercase font-bold text-[#BAA39B] tracking-widest block mb-2 font-mono">
                              Message For Baby
                            </span>
                            <p className="text-xs text-[#4A4A4A] leading-relaxed whitespace-pre-wrap break-all min-h-[140px]">
                              {diaries[selectedCalendarDateStr].content}
                            </p>
                          </div>

                          {/* Positive Guidance reminder banner */}
                          <div className="bg-[#FFF1F0]/40 border border-[#FFD1D1]/60 rounded-2xl p-3 text-[10px] text-[#FF7A7A] leading-normal flex items-start gap-1.5">
                            <span className="text-xs">💡</span>
                            <p>부모의 긍정적인 생각과 평온한 감정선은 뱃속 태아의 면역계 및 정서 안정에 커다란 거름이 됩니다.</p>
                          </div>

                        </div>
                      ) : (
                        
                        /* Write / Edit Mode Form */
                        <div className="space-y-4 animate-fade-in text-left">
                          <h4 className="text-sm font-black text-[#4A4A4A] flex items-center gap-1.5 pb-2 border-b border-[#FEE2E2]">
                            <BookOpen className="w-4 h-4 text-[#FF9A8B]" />
                            <span>{diaries[selectedCalendarDateStr] ? "태교 일지 수정하기" : "새로운 태교 일지 작성하기"}</span>
                          </h4>

                          {/* Title label formulation */}
                          <div>
                            <label className="text-[10px] font-bold text-[#8B8B8B] block mb-1">일지 한 줄 제목</label>
                            <input 
                              type="text"
                              value={diaryTitleInput}
                              onChange={(e) => setDiaryTitleInput(e.target.value)}
                              placeholder="예: 태아가 처음으로 힘차게 꼬물거림을 느낀 날 💓"
                              className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-2xl px-3.5 py-2.5 text-xs outline-none bg-white text-[#4A4A4A] shadow-sm transition-all shadow-[#FFF1F0]"
                            />
                          </div>

                          {/* Emotional picker */}
                          <div>
                            <label className="text-[10px] font-bold text-[#8B8B8B] block mb-1.5">오늘의 정서지수</label>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { emoji: "💖", label: "사랑함" },
                                { emoji: "😊", label: "행복함" },
                                { emoji: "🤰", label: "편안함" },
                                { emoji: "😴", label: "피곤함" },
                                { emoji: "🌟", label: "설렘" }
                              ].map((item) => {
                                const isActive = diaryMoodInput === item.emoji;
                                return (
                                  <button
                                    key={item.emoji}
                                    type="button"
                                    onClick={() => setDiaryMoodInput(item.emoji)}
                                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer flex items-center space-x-1 ${
                                      isActive 
                                        ? "bg-[#FFF1F0] border-[#FF9A8B] text-[#FF7A7A] scale-105 shadow-sm" 
                                        : "bg-white border-[#FFE4E1] text-[#8B8B8B] hover:bg-[#FFF9F5]"
                                    }`}
                                  >
                                    <span className="text-xs select-none">{item.emoji}</span>
                                    <span>{item.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Physical details list */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-[#8B8B8B] block mb-1">산모 건강/신체 신호</label>
                              <select
                                value={diaryMotherStatusInput}
                                onChange={(e) => setDiaryMotherStatusInput(e.target.value)}
                                className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-xl p-2 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="좋음">쾌적함 & 좋음</option>
                                <option value="가뿐함">활기차고 가뿐함</option>
                                <option value="피곤함">허리통증 & 피곤함</option>
                                <option value="배뭉침">간헐적 배 뭉침</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[10px] font-bold text-[#8B8B8B] block mb-1">태아 움직임 / 태동</label>
                              <select
                                value={diaryBabyStatusInput}
                                onChange={(e) => setDiaryBabyStatusInput(e.target.value)}
                                className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-xl p-2 text-xs bg-white text-[#4A4A4A] outline-none shadow-sm"
                              >
                                <option value="평소와 비슷함">평소와 비슷함 꼬물</option>
                                <option value="아주 활발함!">아주 활발함 (폭풍태동)</option>
                                <option value="조용히 휴식중">조용히 깊은 수면/휴식</option>
                              </select>
                            </div>
                          </div>

                          {/* Content */}
                          <div>
                            <label className="text-[10px] font-bold text-[#8B8B8B] block mb-1">꿈틀이에게 건네는 한줄기 다정함</label>
                            <textarea 
                              value={diaryContentInput}
                              onChange={(e) => setDiaryContentInput(e.target.value)}
                              placeholder="사랑하는 꿈틀아, 뱃속에서 포근하게 잘 놀고 있니? 오늘 아빠랑 엄마는 널 위해 가벼운 릴렉스 공원 산책을 하며 맑은 가을 바람 소리를 가득 들려주었단다..."
                              rows={4}
                              className="w-full border border-[#FFE4E1] focus:border-[#FF9A8B] rounded-[24px] p-4 text-xs outline-none bg-white text-[#4A4A4A] shadow-sm transition-all shadow-[#FFF1F0] resize-none leading-relaxed h-[130px]"
                            />
                          </div>

                          {/* Action button groupings */}
                          <div className="flex items-center space-x-2 pt-2">
                            <button
                              type="button"
                              onClick={saveDiaryEntry}
                              className="flex-1 bg-[#FF9A8B] hover:bg-[#FF8A7A] text-white font-bold text-xs py-3 rounded-full hover:shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1"
                            >
                              <span>일지 저장하기</span>
                            </button>

                            {diaries[selectedCalendarDateStr] && (
                              <button
                                type="button"
                                onClick={() => setIsEditingDiary(false)}
                                className="bg-white border border-[#FFE4E1] text-[#8B8B8B] hover:bg-[#FFF9F5] font-bold text-xs py-3 px-4 rounded-full transition-all cursor-pointer"
                              >
                                취소
                              </button>
                            )}
                          </div>

                          <p className="text-[9px] text-[#BAA39B] text-center leading-normal mt-1 block">
                            ※ 새 일지를 등록할 때마다 **경험치 포인트 +30p** 보너스가 증정됩니다! 🎁
                          </p>

                        </div>
                      )}

                    </div>

                  </div>

                  {/* 💝 태교 실천 한줄 소감 아카이브 (Archived reflections) */}
                  <div className="bg-white border border-[#FFE4E1] rounded-[32px] p-6 shadow-[0_8px_30px_rgba(255,228,225,0.15)] mt-6 animate-fade-in text-left">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#FEE2E2] pb-3 mb-4 gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl select-none">📔</span>
                        <div>
                          <h3 className="text-base font-black text-[#4A4A4A]">태교 미션 실천 소감 아카이브</h3>
                          <p className="text-[11px] text-[#8B8B8B]">미션을 완료하고 정성스레 기록했던 우리 가족만의 짧은 감정선 저장소입니다.</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#FF7A7A] bg-[#FFF1F0] border border-[#FFD1D1] px-3 py-1 rounded-full uppercase font-mono shadow-2xs shrink-0 self-end sm:self-auto block font-bold">
                        총 {archivedReflections.length}개 기록됨
                      </span>
                    </div>

                    {archivedReflections.length === 0 ? (
                      <div className="text-center py-10 bg-[#FFF9F5]/40 border border-dashed border-[#FFE4E1] rounded-2xl flex flex-col items-center justify-center space-y-2">
                        <span className="text-2xl select-none text-[#BAA39B]/80">🌸</span>
                        <p className="text-xs text-[#BAA39B] font-bold">아직 완수 후 소감이 기록된 미션이 없습니다.</p>
                        <p className="text-[10px] text-[#BAA39B]/80">임신 {userStats.gestationalWeek}주차 태교 미션을 실천하고 소감을 남겨보세요 💕</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {archivedReflections.map((item) => {
                          const getCategoryEmoji = (cat: string) => {
                            switch (cat) {
                              case "audio": return "🎵 소리태교";
                              case "physical": return "🏃 행동태교";
                              case "mind": return "❤️ 마음태교";
                              case "nutrition": return "🥦 영양태교";
                              default: return "✨ 일상태교";
                            }
                          };

                          return (
                            <div 
                              key={item.id} 
                              className="bg-[#FFF9F5]/50 border border-[#FFE4E1] rounded-[24px] p-4 text-xs hover:shadow-2xs transition-all duration-200 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between mb-3 border-b border-[#FFF0F0] pb-2">
                                  <span className="text-[10px] font-extrabold text-[#FF8A7A] bg-[#FFF1F0] px-2 py-0.5 rounded-md border border-[#FFE4E1]">
                                    {getCategoryEmoji(item.category)}
                                  </span>
                                  <span className="text-[10px] text-[#BAA39B] font-mono font-bold flex items-center gap-1">
                                    📅 {item.date}
                                  </span>
                                </div>

                                <h4 className="text-xs font-bold text-[#4A4A4A] line-clamp-1 mb-1.5" title={item.taskTitle}>
                                  {item.taskTitle}
                                </h4>
                                <p className="text-xs text-[#6B6B6B] leading-relaxed italic bg-white/75 p-3 rounded-2xl border border-[#FFF0F0] font-medium break-words">
                                  "{item.reflection}"
                                </p>
                              </div>
                              
                              <div className="mt-3 text-right flex items-center justify-end gap-1.5 text-[9px] text-[#8B8B8B] font-semibold">
                                <span>with</span>
                                <span className="text-[#FF7A7A] bg-[#FFF1F0] px-2 py-0.5 rounded-full text-[9px] font-bold">
                                  {userStats.babyNickname || "꿈틀이"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>

          </main>

          {/* Footing detail info */}
          <footer className="mt-12 text-center text-[11px] text-[#BAA39B] py-6 border-t border-[#FEE2E2]">
            <p className="font-sans">© 2026 Kkumteul(꿈틀). All rights with complete prenatal health guidelines.</p>
          </footer>

        </div>
      )}

    </div>
  );
}
