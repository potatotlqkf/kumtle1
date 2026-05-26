import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit because we will receive image base64 strings
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Initialize Gemini API securely
// High security guidelines: API key is exclusively accessed server-side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("✅ Gemini API clients initialized successfully server-side");
  } catch (err) {
    console.error("❌ Failed to initialize Gemini Client:", err);
  }
} else {
  console.log("⚠️ GEMINI_API_KEY is not defined in the environment. Running in sandbox/simulation mode with vector generation.");
}

// 👶 Standard / Fallback vector baby drawing generator (provides adorable customized avatars matching user's selections)
function buildVectorBabySvg(options: {
  eyes: string;
  hair: string;
  cheeks: string;
  hatColor: string;
  expression: string;
}) {
  const hatHex = options.hatColor === "pink" ? "#FDA4AF" : options.hatColor === "blue" ? "#93C5FD" : "#FDE047";
  const eyeColor = options.eyes === "big" ? "#1E293B" : "#475569";
  const cheekColor = options.cheeks === "rosy" ? "#FECDD3" : "#FEE2E2";
  const hairStyle = options.hair === "curly" ? "C 65 30, 80 40, 90 35 C 100 30, 110 40, 120 35" : "M 90 25 Q 100 10, 110 25";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
    <!-- Soft Background Sunburst -->
    <rect width="200" height="200" fill="#FFF9F6" rx="40" />
    <circle cx="100" cy="100" r="85" fill="#FFEFEA" opacity="0.6" />
    <circle cx="100" cy="100" r="65" fill="#FFF5F0" />

    <!-- Cute Crib Sparkles -->
    <path d="M 40,35 Q 40,40 45,40 Q 40,40 40,45 Q 40,40 35,40 Q 40,40 40,35 Z" fill="#FDE047" />
    <path d="M 160,45 Q 160,50 165,50 Q 160,50 160,55 Q 160,50 155,50 Q 160,50 160,45 Z" fill="#FDE047" opacity="0.8" />
    <path d="M 150,150 Q 150,153 153,153 Q 150,153 150,156 Q 150,153 147,153 Q 150,153 150,150 Z" fill="#FDA4AF" />

    <!-- Baby Body (Cute Swaddle) -->
    <path d="M 60 140 C 60 100, 140 100, 140 140 C 140 170, 60 170, 60 140 Z" fill="${hatHex}" opacity="0.9" />
    <path d="M 75 125 L 125 125 L 100 165 Z" fill="#FFFFFF" opacity="0.5" />
    <circle cx="100" cy="155" r="10" fill="#FFFFFF" opacity="0.8" />
    <text x="96" y="159" font-family="sans-serif" font-size="12" fill="${hatHex}" font-weight="bold">♥</text>

    <!-- Baby Head / Face -->
    <circle cx="100" cy="85" r="45" fill="#FFE4E6" /> <!-- Soft Peach skin -->
    <circle cx="100" cy="86" r="44" fill="#FFE4D6" opacity="0.4" />

    <!-- Baby Ears -->
    <circle cx="53" cy="85" r="8" fill="#FFE4E6" />
    <circle cx="147" cy="85" r="8" fill="#FFE4E6" />

    <!-- Rosy Cheeks -->
    <circle cx="72" cy="95" r="8" fill="${cheekColor}" opacity="0.75" />
    <circle cx="128" cy="95" r="8" fill="${cheekColor}" opacity="0.75" />

    <!-- Baby Hair -->
    <path d="${hairStyle}" stroke="#78350F" stroke-width="3" stroke-linecap="round" fill="none" />

    <!-- Expressive Eyes -->
    ${options.expression === "laugh" 
      ? `<path d="M 75 85 Q 82 78, 89 85" fill="none" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/>
         <path d="M 111 85 Q 118 78, 125 85" fill="none" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="82" cy="85" r="5" fill="${eyeColor}" />
         <circle cx="118" cy="85" r="5" fill="${eyeColor}" />
         <!-- Adorable eye sparkles -->
         <circle cx="80" cy="83" r="1.5" fill="#FFFFFF" />
         <circle cx="116" cy="83" r="1.5" fill="#FFFFFF" />`
    }

    <!-- Cute Brows -->
    <path d="M 73 75 Q 81 72, 88 75" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />
    <path d="M 112 75 Q 120 72, 127 75" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />

    <!-- Sweet Baby Crown / Cozy Bonnet Hat -->
    <path d="M 60 65 C 60 30, 140 30, 140 65" fill="${hatHex}" />
    <!-- Pom-Pom on top -->
    <circle cx="100" cy="30" r="10" fill="#FFFFFF" stroke="${hatHex}" stroke-width="2" />
    <!-- Hat fold -->
    <path d="M 56 65 C 56 61, 144 61, 144 65" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" />

    <!-- Smiling Mouth with Pacifier or Tongue -->
    ${options.expression === "mush"
      ? `<!-- Cute pacifier -->
         <circle cx="100" cy="100" r="8" fill="#FDE047" />
         <circle cx="100" cy="100" r="4" fill="#FFFFFF" />
         <path d="M 96 100 Q 100 106, 104 100" fill="none" stroke="#E2E8F0" stroke-width="2" />`
      : `<!-- Sweet double tongue smile -->
         <path d="M 92 98 Q 100 108, 108 98" fill="#F43F5E" />
         <path d="M 92 98 Q 100 103, 108 98" fill="none" stroke="#000000" stroke-width="1.5" stroke-linecap="round" />`
    }
    
    <!-- Little Nose -->
    <path d="M 98 89 Q 100 91, 102 89" fill="none" stroke="#B45309" stroke-width="1.5" stroke-linecap="round" />
  </svg>`;
}

// 🩺 API Health Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiEnabled: !!ai });
});

// 👶 1. Generate Baby Face & Explanation Endpoint
app.post("/api/baby/generate", async (req, res) => {
  const { 
    motherPhoto, 
    fatherPhoto, 
    motherTraits, 
    fatherTraits,
    options // Custom visual presets (eyes, cheeks, hair, tone, clothing)
  } = req.body;

  console.log("🍼 Generating baby from mom & dad traits/photos...");

  const babyOptions = {
    eyes: options?.eyes || "big",
    hair: options?.hair || "curly",
    cheeks: options?.cheeks || "rosy",
    hatColor: options?.hatColor || "pink",
    expression: options?.expression || "smile",
  };

  const localSvg = buildVectorBabySvg(babyOptions);
  const base64LocalSvg = `data:image/svg+xml;utf8,${encodeURIComponent(localSvg)}`;

  // Default heartwarming fallback text in Korean
  let explanation = `엄마의 깊고 따뜻한 눈망울과 아빠의 부드럽고 서글서글한 미소를 빼닮은 천사 같은 꿈틀이입니다. 배 속에서 부모님의 기분 좋은 목소리를 들으며 하루하루 무럭무럭 자라나고 있답니다.`;
  let usedAiImage = false;
  let babyImage = base64LocalSvg;
  let debugLog = "";

  if (ai) {
    try {
      // Step A: Generate text features and creative visual prompt using gemini-3.5-flash
      const imageParts: any[] = [];
      
      // If base64 photos are provided, let's include them in the prompt!
      if (motherPhoto && motherPhoto.startsWith("data:")) {
        const parts = motherPhoto.split(",");
        if (parts.length > 1) {
          const mime = parts[0].split(";")[0].split(":")[1] || "image/png";
          imageParts.push({
            inlineData: {
              data: parts[1],
              mimeType: mime
            }
          });
        }
      }

      if (fatherPhoto && fatherPhoto.startsWith("data:")) {
        const parts = fatherPhoto.split(",");
        if (parts.length > 1) {
          const mime = parts[0].split(";")[0].split(":")[1] || "image/png";
          imageParts.push({
            inlineData: {
              data: parts[1],
              mimeType: mime
            }
          });
        }
      }

      const textPrompt = `
      엄마 정보 특징: ${motherTraits || "따뜻하고 상냥한 미소, 동그란 눈매"}
      아빠 정보 특징: ${fatherTraits || "든든하고 오뚝한 코, 지적인 선명한 눈매"}
      위 부모 특징과 동봉된 사진(제공된 경우)을 소화하여, 두 사람을 닮은 아름다운 아기의 모습을 상상해 주세요.
      
      다음 형식의 JSON 데이터 구조로만 응답해 주세요 (마크다운 기호 없이 순수한 json으로 출력해라):
      {
        "explanation": "두 사람의 외모 강점을 어떻게 물려받았는지 묘사하는 감동적인 한국어 서술 (2-3문장. 예: '엄마의 영롱한 하트형 입술과 아빠의 오뚝하고 잘생긴 콧대를 황금 비율로 닮은 기적 같은 꿈틀이입니다.')",
        "visualPrompt": "An English highly creative detailed description to make an incredibly cute, charmingly beautiful sleeping/smiling Korean infant baby drawing/illustration. Max 60 words. Include: 'kawaii style, chibi 3D Pixar rendering, soft lighting, cozy warm bedroom background, cute round cheeks, wearing a pastel yellow onesie'"
      }
      `;

      imageParts.push({ text: textPrompt });

      console.log("➡️ Analyzing parental details with gemini-3.5-flash...");
      const textResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: imageParts,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a professional prenatal counselor and aesthetic genetic artist. Create incredibly touching, beautiful visual prompts and descriptions for prospective parents."
        }
      });

      const resultText = textResponse.text || "{}";
      const cleanJson = resultText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed.explanation) explanation = parsed.explanation;
      
      const visualPrompt = parsed.visualPrompt || "An incredibly gorgeous cute charming smiling detailed baby illustration, pastel nursery background, Pixar-style 3D smooth render, soft lighting, 1K resolution";
      console.log(`🤖 Base prompt generated: "${visualPrompt}"`);

      // Step B: Generate the baby's actual face using gemini pay-as-you-go or free image generation (imagen-4.0-generate-001)
      try {
        console.log("🎨 Directing Imagen model (imagen-4.0-generate-001) to build baby image...");
        const imageGenResult = await ai.models.generateImages({
          model: "imagen-4.0-generate-001",
          prompt: visualPrompt,
          config: {
            numberOfImages: 1,
            outputMimeType: "image/jpeg",
            aspectRatio: "1:1",
          }
        });

        if (imageGenResult.generatedImages && imageGenResult.generatedImages[0]) {
          const rawBytes = imageGenResult.generatedImages[0].image.imageBytes;
          babyImage = `data:image/jpeg;base64,${rawBytes}`;
          usedAiImage = true;
          console.log("✨ Succesfully synthesized high resolution baby face via Imagen!");
        }
      } catch (imgError: any) {
        console.warn("⚠️ Imagen api generation failed or paid key required. Falling back to adorable responsive vector engine.", imgError.message);
        debugLog = imgError.message || "Imagen API requires a paid key or limits exceeded.";
      }

    } catch (apiError: any) {
      console.error("❌ High-level Gemini pipeline failed:", apiError);
      debugLog = apiError.message || "Failed during Gemini pipeline execution.";
    }
  }

  res.json({
    success: true,
    babyImage,
    explanation,
    usedAiImage,
    debugLog: debugLog || "Successfully rendered matching profiles!"
  });
});

// 💬 2. Heartwarming Prenatal Communion Chat Endpoint
app.post("/api/baby/chat", async (req, res) => {
  const { message, week, babyExplanation } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const gestationalWeek = week || 12;
  console.log(`💬 Communion with baby at week ${gestationalWeek}: "${message}"`);

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `엄마/아빠 메세지: "${message}"`,
        config: {
          systemInstruction: `당신은 산모의 배 속에 자라고 있는 태아 '꿈틀이'입니다.
현재 임신 ${gestationalWeek}주차 상태입니다. 아기의 크기나 발달 특징에 걸맞은 애교 있고 사랑스러운 반응을 하세요.
아기가 물려받은 외적 특성이나 정보가 주어진다면 소화하여 대화하세요: "${babyExplanation || '동그란 눈과 장난기 가득한 웃음'}".
- 태아의 시점에서 쓴 다정하고 감동이 가득한 일인칭 편지체 말투 (~해요, ~게요, 웅!, 엄마아빠!)를 쓸 것.
- 한국어를 매우 자연스럽고 친밀하게 구사하며, 2문장 내지 최대 3문장으로 짧고 가슴이 뭉클하게 답변할 것.
- 이모티콘(👶, 💕, 🌸 등)을 자주 사용할 것.
- 아기는 뱃속이 정말 따스하고, 엄마 심장 뛰는 소리와 부드러운 목소리가 세상에서 제일 좋다고 말해야 합니다.
- 임신부인 엄마가 힘들어하면 아주 기특하게 위로해주거나, 엄마의 사랑에 무조건적인 행복을 전달해 안심을 시켜주세요.`
        }
      });

      return res.json({
        success: true,
        reply: response.text || "엄마! 전 뱃속에서 매일매일 엄마 심장박동을 자장가 삼아 행복해하고 있어요. 사랑해요! 💕"
      });
    } catch (err: any) {
      console.warn("⚠️ Chat synthesis threw error, building cozy offline response:", err);
    }
  }

  // Beautiful Cozy Offline responses customized to gestational periods
  const defaultReplies = [
    `엄마! 뱃속은 정말 아늑하고 따뜻해요. 엄마 심장 뛰는 소리가 세상에서 제일 좋은 걸요! 👶💕`,
    `오늘 엄마가 꼬물꼬물 움직이는 절 느꼈을까요? 엄마를 사랑하는 마음을 가득 보낼게요! 🌸✨`,
    `아빠와 엄마의 목소리를 들을 때마다 온몸이 찌릿찌릿 기분이 최고가 돼요! 영원히 사랑해줘요! 🥰🧡`,
    `엄마, 오늘 피곤하진 않으셨나요? 걱정 마세요, 제가 배 속에서 힘차게 응원보내고 있으니까요! 💪👶☘️`,
    `제 손가락, 발가락이 생겨나서 손등을 뺨에 대보며 예쁘게 놀고 있어요. 건강하게 만나요! ❤️🍼`
  ];
  const randIdx = Math.abs(message.length + gestationalWeek) % defaultReplies.length;

  return res.json({
    success: true,
    reply: defaultReplies[randIdx]
  });
});

// Vite & Static Asset Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Kkumteul server is operating perfectly running on http://localhost:${PORT}`);
  });
}

startServer();
