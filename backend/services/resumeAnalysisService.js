import { PDFParse } from 'pdf-parse';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';

// Action verbs dictionary for ATS impact evaluation
const ACTION_VERBS = [
  'developed', 'built', 'engineered', 'implemented', 'designed', 'created',
  'optimized', 'architected', 'integrated', 'deployed', 'spearheaded', 'managed',
  'led', 'improved', 'reduced', 'automated', 'collaborated', 'authored',
  'configured', 'orchestrated', 'solved', 'debugged', 'maintained', 'refactored',
  'tested', 'streamlined', 'delivered', 'accelerated', 'established', 'enhanced',
];

// Common tech skill regex mapping for robust word-boundary detection
const SKILL_REGEX_MAP = {
  'React.js': /\b(react|react\.js|reactjs)\b/i,
  'JavaScript': /\b(javascript|js|es6|es20\d\d|ecmascript)\b/i,
  'HTML': /\b(html|html5)\b/i,
  'CSS': /\b(css|css3)\b/i,
  'Tailwind CSS': /\b(tailwind|tailwindcss)\b/i,
  'Node.js': /\b(node|node\.js|nodejs)\b/i,
  'Express.js': /\b(express|express\.js|expressjs)\b/i,
  'MongoDB': /\b(mongo|mongodb)\b/i,
  'SQL': /\b(sql|mysql|postgresql|postgres|sqlite|relational\s+database)\b/i,
  'Git': /\b(git|github|gitlab|version\s+control)\b/i,
  'Python': /\b(python|python3)\b/i,
  'Java': /\bjava\b(?!script)/i,
  'C++': /\b(c\+\+|cpp)\b/i,
  'TypeScript': /\b(typescript|ts)\b/i,
  'REST API': /\b(rest|restful|api|apis|json|endpoint)\b/i,
  'Docker': /\b(docker|containerization|containers)\b/i,
  'AWS': /\b(aws|amazon\s+web\s+services|s3|ec2|lambda)\b/i,
  'Machine Learning': /\b(machine\s+learning|ml|deep\s+learning|tensorflow|pytorch|scikit-learn|keras)\b/i,
  'Data Structures': /\b(data\s+structures|dsa|algorithms|leetcode|trees|graphs)\b/i,
  'Spring Boot': /\b(spring|spring\s+boot)\b/i,
};

/**
 * Extract raw text from uploaded PDF buffer using pdf-parse v2
 */
export const extractTextFromPdf = async (pdfBuffer) => {
  try {
    const parser = new PDFParse({ data: pdfBuffer });
    const parsedData = await parser.getText();

    if (typeof parser.destroy === 'function') {
      try {
        await parser.destroy();
      } catch (err) {
        // ignore cleanup warning
      }
    }

    const rawText = (parsedData && parsedData.text) ? parsedData.text.trim() : '';

    // If PDF has no extractable text (e.g., scanned image PDF), reject with clear error
    if (!rawText || rawText.length < 20) {
      const error = new Error('This PDF does not contain selectable text. Please upload a text-based PDF resume.');
      error.statusCode = 400;
      throw error;
    }

    return rawText;
  } catch (error) {
    if (error.statusCode === 400) throw error;
    const parseError = new Error('Failed to parse PDF document. Please ensure it is an unencrypted, valid text PDF.');
    parseError.statusCode = 400;
    throw parseError;
  }
};

/**
 * Comprehensive Resume & ATS Analysis Engine
 */
export const analyzeResumeText = async ({ rawText, user, fileName, fileSize }) => {
  // 1. Resolve student target career
  let targetCareer = null;
  let targetCareerTitle = 'Frontend Developer';
  let requiredSkillsList = [];

  if (user.targetCareer) {
    targetCareer = await Career.findById(user.targetCareer).populate('requiredSkills');
    if (targetCareer) {
      targetCareerTitle = targetCareer.title;
      requiredSkillsList = targetCareer.requiredSkills || [];
    }
  }

  // Fallback: If user has no target career selected yet, select Frontend Developer as baseline
  if (!targetCareer) {
    targetCareer = await Career.findOne({ title: /Frontend/i }).populate('requiredSkills');
    if (targetCareer) {
      targetCareerTitle = targetCareer.title;
      requiredSkillsList = targetCareer.requiredSkills || [];
    }
  }

  // 2. Fetch all platform skills to detect broad tech competencies
  const allDbSkills = await Skill.find({}).lean();

  // 3. Detect Skills in Extracted Resume Text
  const detectedSkillsSet = new Set();
  const detectedSkills = [];
  const matchedKeywords = [];
  const missingKeywords = [];

  // Match required career skills
  for (const careerSkill of requiredSkillsList) {
    const skillName = careerSkill.name;
    const regex = SKILL_REGEX_MAP[skillName] || new RegExp(`\\b${escapeRegExp(skillName)}\\b`, 'i');

    if (regex.test(rawText)) {
      if (!detectedSkillsSet.has(skillName)) {
        detectedSkillsSet.add(skillName);
        detectedSkills.push({ name: skillName, isTargetCareerSkill: true });
        matchedKeywords.push(skillName);
      }
    } else {
      missingKeywords.push(skillName);
    }
  }

  // Match remaining catalog skills
  for (const dbSkill of allDbSkills) {
    const skillName = dbSkill.name;
    if (detectedSkillsSet.has(skillName)) continue;

    const regex = SKILL_REGEX_MAP[skillName] || new RegExp(`\\b${escapeRegExp(skillName)}\\b`, 'i');
    if (regex.test(rawText)) {
      detectedSkillsSet.add(skillName);
      detectedSkills.push({ name: skillName, isTargetCareerSkill: false });
    }
  }

  // 4. Detect Action Verbs
  const detectedActionVerbs = [];
  for (const verb of ACTION_VERBS) {
    const verbRegex = new RegExp(`\\b${verb}\\b`, 'i');
    if (verbRegex.test(rawText)) {
      detectedActionVerbs.push(verb);
    }
  }

  // 5. Detect Standard Resume Sections
  const hasSkillsSection = /(?:technical\s+)?skills|technologies|tools|competencies/i.test(rawText);
  const hasProjectsSection = /(?:key\s+|academic\s+|personal\s+)?projects/i.test(rawText);
  const hasEducationSection = /education|academic\s+background|qualifications|academics/i.test(rawText);
  const hasExperienceSection = /experience|work\s+history|internship|employment/i.test(rawText);

  // Detect Contact Info (Email, Phone, Links)
  const emailMatch = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\b[6-9]\d{9}\b/);
  const githubMatch = rawText.match(/github\.com\/[A-Za-z0-9_-]+/i);
  const linkedinMatch = rawText.match(/linkedin\.com\/in\/[A-Za-z0-9_-]+/i);
  const hasContactInfo = Boolean(emailMatch || phoneMatch || githubMatch || linkedinMatch);

  // 6. Detect Projects from Text
  const detectedProjects = extractProjectsFromText(rawText);

  // 7. Detect Education from Text
  const detectedEducation = extractEducationFromText(rawText);

  // 8. Calculate Category ATS Scores (Total 100 points)
  // Category 1: Skills & Career Match (Max 35)
  const totalCareerSkills = requiredSkillsList.length || 6;
  const matchRatio = matchedKeywords.length / totalCareerSkills;
  const skillsScore = Math.min(35, Math.round(matchRatio * 35));

  // Category 2: Sections Structure (Max 20)
  let sectionsScore = 0;
  if (hasSkillsSection) sectionsScore += 5;
  if (hasProjectsSection) sectionsScore += 5;
  if (hasEducationSection) sectionsScore += 5;
  if (hasContactInfo) sectionsScore += 5;

  // Category 3: Projects & Practical Evidence (Max 20)
  let projectsScore = 0;
  if (detectedProjects.length >= 1) projectsScore += 8;
  if (detectedProjects.length >= 2) projectsScore += 6;
  if (githubMatch || /\b(deployed|live\s+demo|vercel|netlify|render)\b/i.test(rawText)) projectsScore += 6;

  // Category 4: Action Verbs & Quantified Metrics (Max 15)
  let actionVerbsScore = 0;
  if (detectedActionVerbs.length >= 1) actionVerbsScore += 4;
  if (detectedActionVerbs.length >= 3) actionVerbsScore += 4;
  if (detectedActionVerbs.length >= 6) actionVerbsScore += 4;
  if (/\b\d+%\b|\b\d+x\b|\b\d+\s*(?:ms|seconds|users|clients|stars)\b/i.test(rawText)) {
    actionVerbsScore += 3;
  }

  // Category 5: Formatting & Length (Max 10)
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  let formattingScore = 0;
  if (wordCount >= 150 && wordCount <= 1200) {
    formattingScore = 10;
  } else if (wordCount >= 80 && wordCount < 150) {
    formattingScore = 6;
  } else {
    formattingScore = 4;
  }

  const rawTotalScore = skillsScore + sectionsScore + projectsScore + actionVerbsScore + formattingScore;
  const finalAtsScore = Math.max(15, Math.min(98, rawTotalScore));

  // 9. Generate Human-Readable Rationale & Score Summary
  let scoreSummary = '';
  if (finalAtsScore >= 80) {
    scoreSummary = `Strong Alignment (${finalAtsScore}/100) — Resume matches ${matchedKeywords.length} of ${totalCareerSkills} core keywords for ${targetCareerTitle}, with well-structured sections and evidence of project implementation.`;
  } else if (finalAtsScore >= 60) {
    scoreSummary = `Moderate Alignment (${finalAtsScore}/100) — Good technical foundation detected, but missing key required skills for ${targetCareerTitle} (${missingKeywords.slice(0, 3).join(', ')}).`;
  } else {
    scoreSummary = `Needs Optimization (${finalAtsScore}/100) — Significant gaps in core ${targetCareerTitle} technologies and structural sections. Review suggestions below to boost ATS parsability.`;
  }

  // 10. Generate Actionable AI Enhancement Suggestions
  const suggestions = [];

  if (missingKeywords.length > 0) {
    suggestions.push(
      `Incorporate missing ${targetCareerTitle} keywords into your skills and project descriptions: ${missingKeywords.slice(0, 4).join(', ')}.`
    );
  }

  if (detectedActionVerbs.length < 4) {
    suggestions.push(
      'Begin your project bullet points with strong technical action verbs (e.g. "Architected", "Engineered", "Optimized", "Integrated") rather than passive descriptions.'
    );
  }

  if (!/\b\d+%\b|\b\d+\s*(?:ms|users|requests)\b/i.test(rawText)) {
    suggestions.push(
      'Quantify your project outcomes with measurable impact metrics (e.g. "reduced load time by 35%", "handled 500+ requests/sec").'
    );
  }

  if (!githubMatch) {
    suggestions.push(
      'Include clickable hyperlinks to your public GitHub profile and live project deployment demos to prove code quality.'
    );
  }

  if (!hasEducationSection) {
    suggestions.push(
      'Ensure an explicit "Education" heading is present with your degree, college name, branch, and expected graduation year.'
    );
  }

  if (wordCount < 200) {
    suggestions.push(
      `Your resume is concise (${wordCount} words). Expand on project architectural decisions, challenges faced, and testing methodologies.`
    );
  }

  // 11. Store or update record in MongoDB
  const categoryScores = {
    skillsMatch: { score: skillsScore, max: 35 },
    sections: { score: sectionsScore, max: 20 },
    projects: { score: projectsScore, max: 20 },
    actionVerbs: { score: actionVerbsScore, max: 15 },
    formatting: { score: formattingScore, max: 10 },
  };

  const resumeAnalysis = await ResumeAnalysis.create({
    user: user._id,
    fileName,
    fileSize,
    targetCareer: targetCareer ? targetCareer._id : null,
    targetCareerTitle,
    atsScore: finalAtsScore,
    scoreSummary,
    categoryScores,
    detectedSkills,
    detectedProjects,
    detectedEducation,
    actionVerbs: detectedActionVerbs,
    matchedKeywords,
    missingKeywords,
    suggestions,
    extractedTextSnippet: rawText.slice(0, 400).replace(/\s+/g, ' ').trim(),
  });

  return resumeAnalysis;
};

/**
 * Helper: Extract realistic project titles and summaries from resume text
 */
function extractProjectsFromText(text) {
  const projects = [];
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  let inProjectsSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect project section boundary
    if (/^(?:key\s+|academic\s+|personal\s+)?projects\b/i.test(line)) {
      inProjectsSection = true;
      continue;
    }

    // Exit on next major section
    if (inProjectsSection && /^(?:education|skills|experience|certifications|achievements|contact)\b/i.test(line)) {
      inProjectsSection = false;
      break;
    }

    if (inProjectsSection) {
      // Look for project title lines (bullet point or bold-style line with colon or hyphen or technologies)
      if (/^[•\-\*]\s*([A-Za-z0-9\s&—–-]+?)(?:\s*[:|\-|–]\s*(.*))?$/.test(line) || /^[A-Z][A-Za-z0-9\s&]{3,40}(?:\s*\|\s*.*|\s*\([A-Za-z0-9,\s]+\))?$/.test(line)) {
        const cleanTitle = line.replace(/^[•\-\*]\s*/, '').split(/[:|\-|–|\(]/)[0].trim();
        if (cleanTitle.length >= 3 && cleanTitle.length <= 50 && !/^(the|this|designed|implemented|built|used)\b/i.test(cleanTitle)) {
          // Look ahead for tech stack
          const nextLine = lines[i + 1] || '';
          projects.push({
            title: cleanTitle,
            summary: line.length > 30 ? line : (nextLine.length > 20 ? nextLine : 'Practical project implementation detected in resume.'),
            technologies: extractTechKeywords(line + ' ' + nextLine),
          });
          if (projects.length >= 4) break;
        }
      }
    }
  }

  // Fallback: If no explicit project heading was found, scan for common project signatures in entire text
  if (projects.length === 0) {
    const projectRegex = /(?:project|application|system|platform|website|dashboard|portal):\s*([A-Za-z0-9\s&—–-]+)/gi;
    let match;
    while ((match = projectRegex.exec(text)) !== null && projects.length < 3) {
      const pTitle = match[1].trim();
      if (pTitle.length >= 4 && pTitle.length <= 40) {
        projects.push({
          title: pTitle,
          summary: match[0],
          technologies: extractTechKeywords(text.slice(match.index, match.index + 200)),
        });
      }
    }
  }

  // If still empty but text mentions platforms/apps
  if (projects.length === 0) {
    const genericMatches = text.match(/\b([A-Z][A-Za-z0-9]+\s+(?:Platform|App|Manager|System|Dashboard|Portal|Tracker|Clone|Engine))\b/g);
    if (genericMatches) {
      const unique = [...new Set(genericMatches)].slice(0, 3);
      for (const p of unique) {
        projects.push({
          title: p,
          summary: `Implementation of ${p} identified in resume.`,
          technologies: extractTechKeywords(text),
        });
      }
    }
  }

  return projects;
}

/**
 * Helper: Extract education details from resume text
 */
function extractEducationFromText(text) {
  const education = [];

  // Degree detection
  const degreeMatch = text.match(/\b(B\.?Tech|B\.?E\.?|M\.?Tech|B\.?Sc|BCA|MCA|Bachelor\s+of\s+[A-Za-z\s]+|Master\s+of\s+[A-Za-z\s]+|Diploma)\b/i);
  // Branch / Major detection
  const branchMatch = text.match(/\b(Computer\s+Science(?:\s+and\s+Engineering)?|Information\s+Technology|Artificial\s+Intelligence(?:\s+and\s+Machine\s+Learning)?|AIML|Data\s+Science|Electronics(?:\s+and\s+Communication)?|Mechanical|Civil)\b/i);
  
  // Find line containing University / College / Institute
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let collegeName = '';
  for (const line of lines) {
    if (/\b(?:University|College|Institute|Academy|Polytechnic)\b/i.test(line) && !/^(?:education|academics)\b/i.test(line)) {
      collegeName = line.split(/[|•–-]/)[0].trim();
      break;
    }
  }

  // Year detection
  const yearMatch = text.match(/\b(20[12][0-9](?:\s*[-–]\s*20[12][0-9]|\s*[-–]\s*Present)?)\b/);
  // Score / CGPA detection
  const scoreMatch = text.match(/(?:CGPA|GPA|Percentage)[:\s]*([0-9]+(?:\.[0-9]+)?(?:\s*\/|\s*%|\s*out of\s*)?(?:10|100)?)/i);

  if (degreeMatch || branchMatch || collegeName) {
    const degreePart = [degreeMatch ? degreeMatch[0] : 'B.Tech', branchMatch ? `in ${branchMatch[0]}` : ''].filter(Boolean).join(' ');
    education.push({
      degree: degreePart || 'Undergraduate Degree',
      institution: collegeName || 'Recognized Institution',
      year: yearMatch ? yearMatch[0] : 'Expected 2026-2027',
      score: scoreMatch ? scoreMatch[0].trim() : '',
    });
  }

  return education;
}

/**
 * Helper: Extract matched tech keywords from a text snippet
 */
function extractTechKeywords(snippet) {
  const techs = [];
  const candidates = ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'Python', 'Java', 'SQL', 'Git', 'Docker', 'AWS', 'REST API', 'TypeScript'];
  for (const c of candidates) {
    if (new RegExp(`\\b${escapeRegExp(c)}\\b`, 'i').test(snippet)) {
      techs.push(c);
    }
  }
  return techs;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
