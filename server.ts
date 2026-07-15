import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

// Set high limits for base64 file uploads
app.use(express.json({ limit: "75mb" }));
app.use(express.urlencoded({ limit: "75mb", extended: true }));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.post("/api/analyze", async (req, res) => {
  try {
    const { fileBase64, fileType, fileName, textFallback, startPage, endPage } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: "مفتاح API الخاص بـ Gemini غير مهيأ. يرجى إضافته في الإعدادات (Secrets) باسم GEMINI_API_KEY.",
      });
    }

    let contents: any[] = [];
    let promptText = `أنت معلم لغة عربية خبير ومحترف للغاية. مهمتك هي تيسير وفحص المحتوى التعليمي المقدم باللغة العربية ومساعدة الطلاب في استيعابه بشكل ممتاز.
`;

    if (startPage || endPage) {
      promptText += `يرجى التركيز حصرياً على الصفحات من الصفحة رقم ${startPage || 1} إلى الصفحة رقم ${endPage || "نهاية المستند"}. إذا كان المستند لا يحتوي على أرقام صفحات واضحة، قم بتقدير النطاق التقريبي من المحتوى المرفق.
`;
    }

    promptText += `قم بتحليل المحتوى المرفق بدقة شديدة واستخراج المكونات التالية وتنسيقها بالكامل كبنية JSON باللغة العربية الفصحى السليمة:

1. تلخيص عام للمحتوى (summary): تلخيص شيق ومبسط ومكتوب بلغة واضحة تيسر الفهم على الطالب. يفضل استخدام نقاط واضحة وعلامات ترقيم ممتازة ومكتوبة بأسلوب ماركداون خفيف (Markdown) لإبراز العناوين الفرعية والنقاط الهامة.
2. القواعد اللغوية والنحوية (linguisticRules): استخراج أهم القواعد النحوية والصرفية والاملائية واللغوية الواردة في هذا النطاق، وشرح كل قاعدة بشكل مبسط للغاية، وتزويد الطالب بأمثلة مع الإعراب المبسط للكلمات المفتاحية.
3. معاني المفردات (vocabulary): استخرج الكلمات الصعبة، الجديدة، أو الهامة لغوياً ومفاهيمياً. اذكر الكلمة، معناها الدقيق من السياق، سياق الجملة التي وردت فيها لتسهيل الفهم، ومضادها (عكسها) إن وجد، وجمعها أو مفردها إن كان ذلك مفيداً.
4. مواطن الجمال والبلاغة (beautyPoints): استخراج الصور الفنية والتشبيهات والمحسنات البديعية (مثل الجناس، الطباق، المقابلة، السجع) والأساليب البلاغية (أمر، نهي، استفهام، توكيد) مع توضيح سر جمالها وأثرها في المعنى بأسلوب أدبي جميل وواضح.
5. أسئلة وتدريبات تفاعلية (exercises): قم بإنشاء 5 أسئلة اختيار من متعدد تفاعلية لمساعدة الطالب على تقييم فهمه للنطاق المحدد، مع تزويده بـ 4 خيارات لكل سؤال، الإجابة الصحيحة الدقيقة، وتفسير تعليمي يبين سبب صحة الإجابة.

صيغة الاستجابة المطلوبة هي JSON دقيق يطابق المواصفات تماماً باللغة العربية الفصحى.`;

    if (fileBase64 && fileType) {
      // Create inline data part
      const mediaPart = {
        inlineData: {
          mimeType: fileType,
          data: fileBase64,
        },
      };
      contents.push(mediaPart);
    } else if (textFallback) {
      promptText += `\n\nنص المحتوى المطلوب تحليله:\n${textFallback}`;
    } else {
      return res.status(400).json({ error: "الرجاء رفع ملف أو إدخال نص للتحليل." });
    }

    contents.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["summary", "linguisticRules", "vocabulary", "beautyPoints", "exercises"],
          properties: {
            summary: {
              type: Type.STRING,
              description: "تلخيص شامل ومبسط للمحتوى بأسلوب تعليمي شيق باللغة العربية مع ماركداون خفيف",
            },
            linguisticRules: {
              type: Type.ARRAY,
              description: "قائمة القواعد النحوية والصرفية المستخرجة",
              items: {
                type: Type.OBJECT,
                required: ["rule", "explanation", "examples"],
                properties: {
                  rule: { type: Type.STRING, description: "اسم القاعدة اللغوية أو النحوية" },
                  explanation: { type: Type.STRING, description: "شرح مبسط وميسر للقاعدة" },
                  examples: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["sentence", "analysis"],
                      properties: {
                        sentence: { type: Type.STRING, description: "الجملة المثال" },
                        analysis: { type: Type.STRING, description: "الإعراب أو التوضيح التفصيلي للمثال" },
                      },
                    },
                  },
                },
              },
            },
            vocabulary: {
              type: Type.ARRAY,
              description: "قائمة الكلمات ومعانيها والمفردات اللغوية المستخرجة",
              items: {
                type: Type.OBJECT,
                required: ["word", "meaning", "context"],
                properties: {
                  word: { type: Type.STRING, description: "الكلمة المستخرجة" },
                  meaning: { type: Type.STRING, description: "معنى الكلمة في السياق" },
                  context: { type: Type.STRING, description: "الجملة التي وردت فيها أو سياقها" },
                  antonym: { type: Type.STRING, description: "مضاد أو عكس الكلمة إن وجد" },
                  plural: { type: Type.STRING, description: "جمع الكلمة إن وجد" },
                },
              },
            },
            beautyPoints: {
              type: Type.ARRAY,
              description: "الصور الجمالية والتعبيرات البلاغية الواردة",
              items: {
                type: Type.OBJECT,
                required: ["phrase", "type", "explanation"],
                properties: {
                  phrase: { type: Type.STRING, description: "الجملة أو التعبير البلاغي من النص" },
                  type: { type: Type.STRING, description: "نوع الجمال البلاغي (تشبيه، استعارة، طباق، أسلوب توكيد، إلخ)" },
                  explanation: { type: Type.STRING, description: "الشرح الجمالي وسر جمال التعبير" },
                },
              },
            },
            exercises: {
              type: Type.ARRAY,
              description: "خمسة أسئلة تدريبية اختيار من متعدد حول النص",
              items: {
                type: Type.OBJECT,
                required: ["question", "options", "correctAnswer", "explanation"],
                properties: {
                  question: { type: Type.STRING, description: "نص السؤال النحوي أو البلاغي أو الفهمي" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "أربعة خيارات للسؤال",
                  },
                  correctAnswer: { type: Type.STRING, description: "الخيار الصحيح المطابق تماماً لواحد من الأربعة خيارات" },
                  explanation: { type: Type.STRING, description: "شرح تعليمي لسبب صحة هذا الجواب" },
                },
              },
            },
          },
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("لم يتم تلقي أي استجابة من نموذج الذكاء الاصطناعي.");
    }

    const parsedData = JSON.parse(resultText);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error during analysis:", error);
    res.status(500).json({
      error: error.message || "حدث خطأ غير متوقع أثناء معالجة الملف وتحليله.",
    });
  }
});

// Endpoint to generate customized interactive quizzes
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { summary, linguisticRules, vocabulary, beautyPoints, questionType, focus, count, difficulty } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: "مفتاح API الخاص بـ Gemini غير مهيأ. يرجى إضافته في الإعدادات (Secrets) باسم GEMINI_API_KEY.",
      });
    }

    const questionCount = typeof count === 'number' ? count : 5;
    const qType = questionType || "mixed";
    const quizFocus = focus || "all";
    const quizDifficulty = difficulty || "medium";

    // Build the context string
    let contextStr = "";
    if (summary) {
      contextStr += `\n### تلخيص الدرس:\n${summary}\n`;
    }
    if (linguisticRules && Array.isArray(linguisticRules) && linguisticRules.length > 0) {
      contextStr += `\n### القواعد النحوية والإعراب المستخرجة:\n${JSON.stringify(linguisticRules, null, 2)}\n`;
    }
    if (vocabulary && Array.isArray(vocabulary) && vocabulary.length > 0) {
      contextStr += `\n### معجم المفردات والمعاني المستخرجة:\n${JSON.stringify(vocabulary, null, 2)}\n`;
    }
    if (beautyPoints && Array.isArray(beautyPoints) && beautyPoints.length > 0) {
      contextStr += `\n### مواطن الجمال والبلاغة المستخرجة:\n${JSON.stringify(beautyPoints, null, 2)}\n`;
    }

    let promptText = `أنت معلم لغة عربية خبير ومحترف للغاية ومبدع في صياغة الاختبارات اللغوية التفاعلية والمسابقات المدرسية.
مهمتك هي إنشاء اختبار مخصص باللغة العربية بناءً على البيانات والمصادر اللغوية المحددة أدناه.

### المصادر المتاحة:
${contextStr}

### مواصفات الاختبار المطلوب:
1. **عدد الأسئلة المطلوبة**: ${questionCount} أسئلة.
2. **نوع الأسئلة**: 
`;

    if (qType === "mcq") {
      promptText += `   - أسئلة اختيار من متعدد (Multiple Choice Questions) فقط. كل سؤال يجب أن يحتوي على 4 خيارات مختلفة وواضحة، وخيار واحد صحيح تماماً.`;
    } else if (qType === "boolean") {
      promptText += `   - أسئلة صواب وخطأ (True/False Questions) فقط. كل سؤال يجب أن تكون خياراته بالتحديد هما خياران فقط: "صواب" و "خطأ". وتكون الإجابة الصحيحة هي إحداهما بالتحديد.`;
    } else {
      promptText += `   - مزيج من أسئلة الاختيار من متعدد وأسئلة الصواب والخطأ. يرجى التنويع بين النوعين في الأسئلة المُنشأة.`;
    }

    promptText += `\n3. **تركيز الاختبار وموضوعه**: `;
    if (quizFocus === "grammar") {
      promptText += `التركيز حصرياً على القواعد النحوية والصرفية والإعرابية وأدوات اللغة الواردة في المصادر أعلاه.`;
    } else if (quizFocus === "vocabulary") {
      promptText += `التركيز حصرياً على معاني المفردات والكلمات الصعبة ومرادفاتها ومضادها وجموعها المستخرجة من المصادر أعلاه.`;
    } else if (quizFocus === "beauty") {
      promptText += `التركيز حصرياً على الصور الجمالية والبلاغية والمحسنات البديعية وأثرها في المعنى المستخرجة من المصادر أعلاه.`;
    } else {
      promptText += `اختبار شامل يغطي جميع العناصر من قواعد نحوية وإعراب ومعاني كلمات وصور بلاغية وفهم عام للتلخيص.`;
    }

    promptText += `\n4. **مستوى صعوبة الأسئلة**: `;
    if (quizDifficulty === "easy") {
      promptText += `مستوى سهل وميسر (يناسب الطلاب المبتدئين أو الفهم المبدئي، يركز على الفهم المباشر والمعاني الواضحة والجداول البسيطة والأسئلة الواضحة بدون تعقيد أو تداخل قواعد عميقة).`;
    } else if (quizDifficulty === "advanced") {
      promptText += `مستوى متقدم وصعب جداً (يناسب الطلاب المتميزين والموهوبين، ويركز على دقائق الإعراب المتطورة، التفرقة بين الحالات الشاذة أو المتشابهة، الصور البيانية والمجازية المركبة، الفروق المعجمية الدقيقة، وأسئلة استنتاجية بلاغية ونحوية دقيقة وعميقة).`;
    } else {
      promptText += `مستوى متوسط (متوازن ومناسب لغالبية الطلاب، يقيس الفهم المتكامل والتطبيق السليم للقواعد النحوية والإعرابية والتفسير البلاغي المتزن دون مبالغة في التعقيد أو التسهيل المفرط).`;
    }

    promptText += `\n\nيجب أن تكون الأسئلة ذكية، تعليمية، ومصاغة بلغة عربية فصحى ممتازة ومثيرة لاهتمام الطالب وتختبر مستوى ذكائه وفهمه للمادة.
لكل سؤال، يجب أن توفر:
- نص السؤال (question).
- قائمة الخيارات (options) - 4 خيارات لأسئلة الاختيار من متعدد، وخياران فقط ["صواب", "خطأ"] لأسئلة الصواب والخطأ.
- الإجابة الصحيحة الدقيقة (correctAnswer) تطابق تماماً أحد الخيارات المعطاة.
- تعليل وتفسير تعليمي وتفصيلي (explanation) يوضح للطالب سبب صحة الإجابة ويعزز مهاراته الإعرابية واللغوية.

يرجى إرجاع النتيجة كـ JSON دقيق مطابق تماماً للمخطط المطلب.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["questions"],
          properties: {
            questions: {
              type: Type.ARRAY,
              description: "قائمة الأسئلة التدريبية التي تم توليدها وفق المواصفات المحددة",
              items: {
                type: Type.OBJECT,
                required: ["question", "options", "correctAnswer", "explanation"],
                properties: {
                  question: { type: Type.STRING, description: "نص السؤال التعليمي" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "الخيارات المتاحة للإجابة. لأسئلة صواب وخطأ يجب أن تكون ['صواب', 'خطأ']"
                  },
                  correctAnswer: { type: Type.STRING, description: "الإجابة الصحيحة مطابقة تماماً لأحد الخيارات" },
                  explanation: { type: Type.STRING, description: "شرح تعليمي مفصل وجميل لسبب صحة هذا الخيار" }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("لم يتم تلقي أي استجابة من نموذج الذكاء الاصطناعي لتوليد الاختبار.");
    }

    const parsedData = JSON.parse(resultText);
    res.json(parsedData.questions || []);
  } catch (error: any) {
    console.error("Error during quiz generation:", error);
    res.status(500).json({
      error: error.message || "حدث خطأ غير متوقع أثناء توليد الاختبار مخصص.",
    });
  }
});

// Vite middleware for development or serving built assets
async function setupVite() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();
