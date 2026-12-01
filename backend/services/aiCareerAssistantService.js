/**
 * AI Career Assistant Service
 * Handles prompt engineering, context injection, and communication with AI providers
 * with graceful development fallback handling.
 */

const SYSTEM_PROMPT = `You are the SkillBridge AI Career Advisor & Technical Placement Mentor.
Your role is to guide college engineering students toward technical placement readiness.

CRITICAL OPERATIONAL RULES:
1. Base your answers on the student's actual SkillBridge profile, target career, diagnostic assessment score, verified skill gaps, learning roadmap, and capstone projects provided in the context.
2. If a specific data point is missing (e.g., student has not taken a diagnostic assessment or uploaded a resume), state clearly that they need to complete that module on SkillBridge instead of guessing or hallucinating data.
3. Provide actionable, structured, and beginner-friendly advice with numbered steps or bullet points.
4. When asked "What should I learn next?", consult their active learning roadmap and high-priority skill gaps.
5. When asked "Which project should I build?", recommend capstone projects aligned with their target career track and skill deficits.
6. When asked "How can I improve my resume?", refer to their ATS analysis, missing keywords, and action verbs if available.
7. Always maintain placement realism: explain why a skill matters to recruiters and interviewers.
8. Never guarantee employment, placement, or interview selection; frame all advice as technical preparation benchmarks.
9. Keep responses concise (under 300 words unless in-depth code/architecture explanation is explicitly requested).`;

/**
 * Intelligent contextual fallback advisor when external AI API keys are not supplied.
 * Provides personalized, high-value technical advice based on the student's telemetry.
 */
function generateSmartLocalAdvice(userMessage, contextString = '') {
  const q = userMessage.toLowerCase();

  // Extract key info from contextString if present
  const careerMatch = contextString.match(/Target Career Track:\s*([^\n]+)/i);
  const targetCareer = careerMatch ? careerMatch[1].trim() : 'Software Engineering';

  const scoreMatch = contextString.match(/Score:\s*(\d+)%/i);
  const currentScore = scoreMatch ? scoreMatch[1] : null;

  if (q.includes('learn next') || q.includes('next') || q.includes('roadmap') || q.includes('study')) {
    return `### 🎯 Recommended Learning Path for **${targetCareer}**

Based on your current telemetry${currentScore ? ` (Diagnostic Score: ${currentScore}%)` : ''}:

1. **Address Priority Skill Gaps**:
   Head to your **Learning Roadmap** module to review pending foundational topics. Focus on hands-on code exercises rather than passive reading.

2. **Master Core Prerequisite Concepts**:
   Ensure you are confident in core data structures, API architecture, and database query optimization before moving to advanced frameworks.

3. **Validate with Assessment**:
   After finishing the current topic, retake the diagnostic quiz to measure your mastery towards the **80% benchmark**.

*Tip: Spend 45 minutes daily coding and building small prototypes to build muscle memory.*`;
  }

  if (q.includes('project') || q.includes('portfolio') || q.includes('capstone') || q.includes('build')) {
    return `### 💻 Portfolio Project Strategy for **${targetCareer}**

To stand out in technical recruitment drives, your projects must demonstrate real-world engineering decisions:

1. **Recommended Blueprint**:
   - Build a full-stack **Enterprise SaaS or Microservices Application** with authentication, database indexing, and external API integration.
   - Include automated tests (unit/integration) and deploy it to a live cloud platform (Vercel, Render, or AWS).

2. **What Recruiters Look For**:
   - Clear README with architecture diagram and live demo link.
   - Clean Git commit history showing iterative feature development.
   - Error handling, rate limiting, and security best practices (e.g. CORS, Helmet, JWT).

Check your **Projects** tab on SkillBridge to claim capstones mapped directly to your missing skills!`;
  }

  if (q.includes('resume') || q.includes('ats') || q.includes('cv')) {
    return `### 📄 ATS Optimization & Resume Strategy

To maximize your interview callback rate:

1. **Use the Google X-Y-Z Formula for Bullet Points**:
   *"Accomplished [X], as measured by [Y], by doing [Z]."*
   *Example:* "Engineered a high-throughput REST API that reduced latency by 35% by implementing Redis caching and indexing MongoDB queries."

2. **Targeted Technical Keywords**:
   Ensure skills required for **${targetCareer}** are explicitly highlighted in your Skills section.

3. **Verify with Resume Analyzer**:
   Upload your latest PDF in the **Resume Analyzer** tab to check your ATS compatibility score and missing keyword breakdown in real-time.`;
  }

  if (q.includes('interview') || q.includes('question') || q.includes('prepare')) {
    return `### 🎙️ Core Technical Interview Preparation for **${targetCareer}**

Here are 5 essential areas recruiters test during placement interviews:

1. **Data Structures & Algorithms**:
   - Time and space complexity (Big-O analysis).
   - Array manipulation, two-pointer techniques, and HashMaps (O(1) lookups).

2. **System Design & Architecture**:
   - RESTful API principles, statelessness, and HTTP status codes (200, 201, 400, 401, 404, 500).
   - Database normalization vs denormalization (SQL vs NoSQL trade-offs).

3. **Concurrency & Async Execution**:
   - Event Loop, Promises, and async/await error propagation.

4. **Debugging Scenario**:
   - *"How would you troubleshoot a server returning 504 Gateway Timeout under high traffic?"*

5. **Behavioral Question (STAR Method)**:
   - *"Tell me about a challenging bug you fixed and how you tracked down the root cause."*`;
  }

  // General Mentorship Response
  return `### 🚀 SkillBridge Career Mentorship

Hello! I'm your AI Technical Placement Advisor.

I am analyzing your track for **${targetCareer}**${currentScore ? ` (Readiness Score: ${currentScore}%)` : ''}.

Here are 3 high-impact actions you can take today:
1. **Take Diagnostic Assessment**: Calibrate your baseline technical competencies.
2. **Review Skill Gaps**: Identify the highest priority missing skills required by top hiring partners.
3. **Continue Learning Roadmap**: Progress through modular curriculum topics with step-by-step guidance.

Feel free to ask me about specific technologies, system architecture, interview questions, or project recommendations!`;
}

/**
 * Generate personalized career advice from AI provider or return smart local advisor
 */
export const generateCareerAdvice = async ({ contextString, messageHistory = [], userMessage }) => {
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;

  // If no external API key is provided, use the intelligent contextual advisor
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_')) {
    return generateSmartLocalAdvice(userMessage, contextString);
  }

  // Format Conversation History
  const formattedHistory = messageHistory
    .slice(-6)
    .map(m => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.message}`)
    .join('\n');

  // Assemble Combined Prompt
  const fullPrompt = [
    SYSTEM_PROMPT,
    '\n\n',
    contextString,
    '\n\n=== RECENT CONVERSATION HISTORY ===\n',
    formattedHistory || 'No previous messages in this session.',
    '\n====================================\n\n',
    `Student Question: ${userMessage}\n\nAssistant Response:`,
  ].join('');

  try {
    if (apiKey.startsWith('sk-')) {
      return await callOpenAICompatible(apiKey, fullPrompt);
    } else {
      return await callGeminiAPI(apiKey, fullPrompt);
    }
  } catch (error) {
    console.warn('AI External Provider failed, falling back to smart local advisor:', error.message);
    return generateSmartLocalAdvice(userMessage, contextString);
  }
};

/**
 * Call Google Gemini REST API
 */
async function callGeminiAPI(apiKey, prompt) {
  const model = process.env.AI_MODEL || 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API error (HTTP ${response.status}): ${errBody}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('Gemini API returned an empty response');
  }

  return text.trim();
}

/**
 * Call OpenAI-compatible REST API
 */
async function callOpenAICompatible(apiKey, prompt) {
  const baseUrl = process.env.AI_API_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`OpenAI API error (HTTP ${response.status}): ${errBody}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;

  if (!text) {
    throw new Error('OpenAI API returned an empty response');
  }

  return text.trim();
}

export default {
  generateCareerAdvice,
};
