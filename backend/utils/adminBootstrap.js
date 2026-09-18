import User from '../models/User.js';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';

/**
 * Ensures an administrator account exists in the database.
 * If no admin user is detected, a default institutional admin is seeded.
 */
export const ensureAdminUser = async () => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      console.log('⚡ No admin account found. Bootstrapping default administrator...');

      // User model pre-save hook automatically hashes plain-text passwords
      const defaultAdmin = await User.create({
        name: 'SkillBridge Admin',
        email: 'admin@skillbridge.com',
        password: 'admin123',
        role: 'admin',
        education: 'M.Tech CSE',
        college: 'SkillBridge Institute of Technology',
        branch: 'Computer Science & Engineering',
        semester: 'Faculty / Administration',
      });

      console.log(`✅ Default admin account created: ${defaultAdmin.email} (Password: admin123)`);
    }
  } catch (error) {
    console.error('⚠️ Admin bootstrap warning:', error.message);
  }
};

/**
 * Ensures a presentation demo student exists in the database.
 * Provides instant showcase capabilities for portfolio visitors and technical interviewers.
 */
export const ensureDemoStudent = async () => {
  try {
    const student = await User.findOne({ email: 'student@skillbridge.com' });
    if (!student) {
      console.log('⚡ Bootstrapping default demo student for portfolio & showcase...');
      const targetCareer = (await Career.findOne({ title: 'Frontend Developer' })) || (await Career.findOne());
      const skillDocs = await Skill.find({ name: { $in: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Git'] } });
      const userSkills = skillDocs.map(s => ({ skill: s._id, level: 'Intermediate' }));

      const demoStudent = await User.create({
        name: 'Alex Chen',
        email: 'student@skillbridge.com',
        password: 'password123',
        role: 'student',
        education: 'B.Tech',
        college: 'National Institute of Technology',
        branch: 'Computer Science & Engineering',
        semester: '7th Semester',
        targetCareer: targetCareer ? targetCareer._id : null,
        skills: userSkills,
        projects: [
          {
            title: 'Campus Event Hub',
            role: 'Frontend Lead',
            description: 'Responsive React portal for university clubs and hackathon registrations.',
            link: 'https://github.com/example/campus-hub',
          },
        ],
        certificates: [
          {
            name: 'Modern Web Development',
            issuer: 'freeCodeCamp',
            year: '2025',
          },
        ],
      });

      console.log(`✅ Default demo student created: ${demoStudent.email} (Password: password123)`);
    }
  } catch (error) {
    console.error('⚠️ Demo student bootstrap warning:', error.message);
  }
};

export default ensureAdminUser;

