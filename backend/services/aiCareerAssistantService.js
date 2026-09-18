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
 * Generate personalized career advice from AI provider or return development fallback
 */
export const generateCareerAdvice = async ({ contextString, messageHistory = [], userMessage }) => {
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;

  // 1. Fallback Mode if API key is not configured
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_')) {
    return (
      'AI service is not configured. Add AI_API_KEY to the backend environment to enable personalized AI responses.'
    );
  }

  // 2. Format Conversation History
  const formattedHistory = messageHistory
    .slice(-6)
    .map(m => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.message}`)
    .join('\n');

  // 3. Assemble Combined Prompt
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
    // 4. Provider Dispatch
    if (apiKey.startsWith('sk-')) {
      // OpenAI / Compatible Provider
      return await callOpenAICompatible(apiKey, fullPrompt);
    } else {
      // Default: Google Gemini REST API (gemini-1.5-flash)
      return await callGeminiAPI(apiKey, fullPrompt);
    }
  } catch (error) {
    console.error('AI Service Provider Error:', error.message);
    const providerErr = new Error('The AI assistant is temporarily unavailable. Please try again.');
    providerErr.statusCode = 503;
    throw providerErr;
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
