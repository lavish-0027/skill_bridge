import rateLimit from 'express-rate-limit';

/**
 * Authentication Rate Limiter
 * Guards /api/auth/login and /api/auth/register against brute-force attacks and credential stuffing.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit each IP to 15 login/register requests per windowMs
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
});

/**
 * AI Assistant Rate Limiter
 * Protects downstream LLM APIs from quota exhaustion and denial-of-service.
 */
export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each student/IP to 30 AI prompts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI advisor query limit reached. Please wait a few minutes before submitting more prompts.',
  },
});

/**
 * Resume Analysis Rate Limiter
 * Restricts computationally heavy PDF text extraction and ATS keyword scoring.
 */
export const resumeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit each IP to 15 resume uploads per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Resume upload limit reached. Please wait 15 minutes before analyzing more resumes.',
  },
});

/**
 * General API Limiter
 * Fallback protection against high-frequency crawling and API flooding.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // 300 requests per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests sent to the SkillBridge API. Please slow down your requests.',
  },
});

export default {
  authLimiter,
  aiLimiter,
  resumeLimiter,
  apiLimiter,
};
