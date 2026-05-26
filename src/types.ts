export interface BabyProfile {
  babyImage: string;
  explanation: string;
  usedAiImage: boolean;
  eyes: string;
  hair: string;
  cheeks: string;
  hatColor: string;
  expression: string;
}

export interface UserStats {
  points: number;
  completedTasks: string[]; // List of task IDs completed today
  completedHistory: Record<string, string[]>; // date string -> list of task IDs
  purchasedItems: string[]; // List of GiftItem IDs
  gestationalWeek: number; // Current week (4, 8, 12, 16, 20, 24, 28, 32, 36, 40)
  babyNickname: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "baby";
  text: string;
  timestamp: string;
}

export interface DiaryEntry {
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood: string; // e.g., "😊", "💖", "🤰", "😴", "🌟"
  motherStatus: string; // e.g., "좋음", "피곤함", "배뭉침", "가뿐함"
  babyStatus: string; // e.g., "아주 활발함!", "조용히 휴식중", "평소와 비슷함"
}

export interface MissionReflection {
  id: string; // simple timestamp-based ID or random ID
  taskId: string;
  taskTitle: string;
  category: string;
  date: string; // YYYY-MM-DD
  reflection: string;
}

