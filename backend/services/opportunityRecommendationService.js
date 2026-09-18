import Opportunity from '../models/Opportunity.js';
import User from '../models/User.js';
import AssessmentResult from '../models/AssessmentResult.js';
import StudentOpportunity from '../models/StudentOpportunity.js';

/**
 * Personalized Opportunity Recommendation Service
 * Transparent, rule-based matching based on target career, diagnostic skill gaps, and profile skills.
 */
export const getRecommendedOpportunitiesForStudent = async (userId) => {
  // 1. Fetch user with target career and profile skills
  const user = await User.findById(userId)
    .populate('targetCareer')
    .populate('skills.skill')
    .lean();

  if (!user) {
    throw new Error('User profile not found');
  }

  // 2. Fetch student's tracked opportunities (Saved, Applied)
  const trackedOpportunities = await StudentOpportunity.find({ user: userId }).lean();
  const trackedMap = new Map();
  for (const track of trackedOpportunities) {
    trackedMap.set(track.opportunity.toString(), {
      status: track.status,
      savedAt: track.savedAt,
      appliedAt: track.appliedAt,
    });
  }

  // 3. Fetch all active, unexpired opportunities
  const now = new Date();
  const activeOpportunities = await Opportunity.find({
    status: 'Active',
    $or: [{ deadline: null }, { deadline: { $gt: now } }],
  })
    .populate('career', 'title category')
    .populate('skills', 'name category')
    .lean();

  // 4. Handle State: No Career Selected
  if (!user.targetCareer) {
    const formattedGeneral = activeOpportunities.map(opp => {
      const tracking = trackedMap.get(opp._id.toString()) || null;
      return {
        ...opp,
        relevanceScore: 1,
        matchedSkills: (opp.skills || []).map(s => ({
          name: s.name,
          matched: false,
          isGap: false,
        })),
        reason: 'General active opportunity. Select a target career in your profile to unlock personalized recommendations.',
        studentStatus: tracking ? tracking.status : null,
        savedAt: tracking ? tracking.savedAt : null,
        appliedAt: tracking ? tracking.appliedAt : null,
      };
    });

    return {
      careerSelected: false,
      personalized: false,
      targetCareerTitle: null,
      disclaimer: 'Recommendation score reflects profile relevance only. It does not represent selection probability or hiring guarantee.',
      count: formattedGeneral.length,
      opportunities: formattedGeneral,
    };
  }

  const targetCareerId = user.targetCareer._id.toString();
  const targetCareerTitle = user.targetCareer.title;

  // 5. Gather Student Profile Skills (Set of skill names & IDs)
  const studentSkillIds = new Set();
  const studentSkillNames = new Set();
  if (Array.isArray(user.skills)) {
    for (const item of user.skills) {
      if (item.skill) {
        studentSkillIds.add(item.skill._id.toString());
        studentSkillNames.add(item.skill.name.toLowerCase());
      }
    }
  }

  // Gather Student Project Technologies (Set of lowercase tech strings)
  const studentProjectTechs = new Set();
  if (Array.isArray(user.projects)) {
    for (const proj of user.projects) {
      if (proj.description) {
        const tokens = proj.description.toLowerCase().split(/[\s,.-]+/);
        tokens.forEach(t => studentProjectTechs.add(t));
      }
    }
  }

  // 6. Check Latest Diagnostic Assessment for Skill Gaps
  const latestAssessment = await AssessmentResult.findOne({ user: userId })
    .sort({ createdAt: -1 })
    .lean();

  const isPersonalized = Boolean(latestAssessment);
  const gapMap = new Map(); // skillId -> { priority, score }

  if (latestAssessment && Array.isArray(latestAssessment.skillBreakdown)) {
    for (const item of latestAssessment.skillBreakdown) {
      if (item.skill && item.score < 80) {
        let priority = 'Low';
        let bonus = 2;
        if (item.score < 50) {
          priority = 'High';
          bonus = 4;
        } else if (item.score < 70) {
          priority = 'Medium';
          bonus = 3;
        }

        gapMap.set(item.skill.toString(), {
          priority,
          bonus,
          score: item.score,
        });
      }
    }
  }

  // 7. Calculate Rule-Based Relevance Score for each Opportunity
  const scoredOpportunities = activeOpportunities.map(opp => {
    let score = 0;
    const reasonsList = [];
    const matchedSkills = [];
    const highGapsMatched = [];
    const otherGapsMatched = [];
    const profileSkillsMatched = [];

    const oppCareerId = opp.career ? opp.career._id.toString() : '';
    const isCareerMatch = oppCareerId === targetCareerId;

    // A. Target Career Match: +5 points
    if (isCareerMatch) {
      score += 5;
      reasonsList.push(`Directly matches your target career track (${targetCareerTitle})`);
    }

    // B. Skill Evaluations
    if (Array.isArray(opp.skills)) {
      for (const skill of opp.skills) {
        const skillId = skill._id.toString();
        const skillName = skill.name;
        const lowerName = skillName.toLowerCase();

        const isGap = gapMap.has(skillId);
        const hasProfileSkill = studentSkillIds.has(skillId) || studentSkillNames.has(lowerName);

        let skillMatched = false;
        let gapInfo = null;

        if (isGap) {
          gapInfo = gapMap.get(skillId);
          score += gapInfo.bonus;
          skillMatched = true;

          if (gapInfo.priority === 'High') {
            highGapsMatched.push(skillName);
          } else {
            otherGapsMatched.push(skillName);
          }
        } else if (hasProfileSkill) {
          score += 1;
          skillMatched = true;
          profileSkillsMatched.push(skillName);
        }

        matchedSkills.push({
          name: skillName,
          matched: skillMatched,
          isGap,
          gapPriority: gapInfo ? gapInfo.priority : null,
        });
      }
    }

    // C. Project / Technology Match: +1 point
    if (Array.isArray(opp.technologies)) {
      for (const tech of opp.technologies) {
        if (studentProjectTechs.has(tech.toLowerCase())) {
          score += 1;
          break; // cap at +1 for project overlap
        }
      }
    }

    // D. Compile Human-Readable Reason
    if (highGapsMatched.length > 0) {
      reasonsList.push(`Reinforces High-Priority skill gap in ${highGapsMatched.join(', ')}`);
    } else if (otherGapsMatched.length > 0) {
      reasonsList.push(`Addresses verified learning path gap in ${otherGapsMatched.join(', ')}`);
    } else if (profileSkillsMatched.length > 0) {
      reasonsList.push(`Leverages your verified skills in ${profileSkillsMatched.slice(0, 3).join(', ')}`);
    }

    if (reasonsList.length === 0) {
      reasonsList.push(`Relevant industry opening in ${opp.career?.category || 'technology'}`);
    }

    const tracking = trackedMap.get(opp._id.toString()) || null;

    return {
      ...opp,
      relevanceScore: score,
      matchedSkills,
      reason: reasonsList.join(' · '),
      studentStatus: tracking ? tracking.status : null,
      savedAt: tracking ? tracking.savedAt : null,
      appliedAt: tracking ? tracking.appliedAt : null,
    };
  });

  // 8. Sort descending by relevance score, then by upcoming deadline
  scoredOpportunities.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) {
      return b.relevanceScore - a.relevanceScore;
    }
    if (a.deadline && b.deadline) {
      return new Date(a.deadline) - new Date(b.deadline);
    }
    return 0;
  });

  return {
    careerSelected: true,
    personalized: isPersonalized,
    targetCareerTitle,
    disclaimer: 'Recommendation score reflects profile relevance only. It does not represent selection probability or hiring guarantee.',
    count: scoredOpportunities.length,
    opportunities: scoredOpportunities,
  };
};

export default {
  getRecommendedOpportunitiesForStudent,
};
