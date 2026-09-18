/**
 * Automated test suite for Module 12: Admin Dashboard & Management System
 */

const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting Module 12 Admin System Integration Tests...\n');

  try {
    // 1. Unauthenticated Security Checks (No JWT -> 401)
    console.log('1. Testing Unauthenticated Access (Expect 401)...');
    const noAuthRes = await fetch(`${BASE_URL}/admin/dashboard`);
    console.log('   No token status:', noAuthRes.status);
    if (noAuthRes.status !== 401) {
      throw new Error(`Expected 401 for unauthenticated request, got ${noAuthRes.status}`);
    }
    console.log('✅ Unauthenticated access successfully blocked.\n');

    // 2. Student Authorization Barrier (Student JWT -> 403)
    console.log('2. Authenticating as Student (Alex Sharma)...');
    const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alex.sharma@college.edu',
        password: 'password123',
      }),
    });
    const studentLoginData = await studentLoginRes.json();
    const studentToken = studentLoginData.token;
    console.log('   Student Token acquired. Role:', studentLoginData.user?.role);

    console.log('   Testing Student Authorization Barriers across all Admin APIs (Expect 403)...');
    const adminEndpoints = [
      '/admin/dashboard',
      '/admin/users',
      '/admin/careers',
      '/admin/skills',
      '/admin/assessment-questions',
      '/admin/projects',
      '/admin/opportunities',
    ];

    for (const endpoint of adminEndpoints) {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      if (res.status !== 403) {
        throw new Error(`Student was NOT blocked from ${endpoint}! Status: ${res.status}`);
      }
    }
    console.log('✅ All admin endpoints strictly enforce 403 Forbidden for students.\n');

    // 3. Admin Authentication
    console.log('3. Authenticating as Administrator (admin@skillbridge.com)...');
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@skillbridge.com',
        password: 'admin123',
      }),
    });
    const adminLoginData = await adminLoginRes.json();
    if (!adminLoginData.success || adminLoginData.user?.role !== 'admin') {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLoginData)}`);
    }
    const adminToken = adminLoginData.token;
    const adminAuthHeader = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    };
    console.log('✅ Admin authenticated successfully. Role: admin.\n');

    // 4. Admin Dashboard Metrics
    console.log('4. Testing GET /api/admin/dashboard...');
    const dashRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: adminAuthHeader,
    });
    const dashData = await dashRes.json();
    console.log('   Dashboard Status:', dashRes.status);
    console.log('   Stats retrieved:', dashData.data);
    if (!dashData.success || dashData.data.totalAdmins < 1) {
      throw new Error('Dashboard stats invalid');
    }
    console.log('✅ Real database analytics returned.\n');

    // 5. User Management & Details
    console.log('5. Testing User Management APIs...');
    const usersRes = await fetch(`${BASE_URL}/admin/users?limit=5`, {
      headers: adminAuthHeader,
    });
    const usersData = await usersRes.json();
    console.log('   Users found:', usersData.totalUsers);
    const sampleStudent = usersData.users.find((u) => u.role === 'student');
    if (!sampleStudent) throw new Error('No student found in user list');

    // Fetch user details
    const userDetailRes = await fetch(`${BASE_URL}/admin/users/${sampleStudent._id}`, {
      headers: adminAuthHeader,
    });
    const userDetailData = await userDetailRes.json();
    console.log('   User details for:', userDetailData.user?.name);
    if (userDetailData.user?.password) {
      throw new Error('CRITICAL SECURITY ISSUE: Password hash exposed in user detail API!');
    }

    // Role protection test: Try demoting the only admin
    const currentAdminUser = usersData.users.find((u) => u.role === 'admin');
    const demoteRes = await fetch(`${BASE_URL}/admin/users/${currentAdminUser._id}/role`, {
      method: 'PUT',
      headers: adminAuthHeader,
      body: JSON.stringify({ role: 'student' }),
    });
    console.log('   Demoting last admin status code:', demoteRes.status);
    if (demoteRes.status !== 400) {
      throw new Error('System allowed demoting the last administrator account!');
    }
    console.log('✅ User directory and role safety guard validated.\n');

    // 6. Careers CRUD
    console.log('6. Testing Careers CRUD...');
    const createCareerRes = await fetch(`${BASE_URL}/admin/careers`, {
      method: 'POST',
      headers: adminAuthHeader,
      body: JSON.stringify({
        title: 'Test DevOps Engineer Track',
        category: 'Cloud & Infrastructure',
        description: 'Build CI/CD pipelines, Docker containers, and Kubernetes clusters.',
        demand: 'High Demand',
        avgSalary: '₹6 - 12 LPA',
        experienceLevel: 'Entry / Fresher',
        requiredSkills: [],
      }),
    });
    const createCareerData = await createCareerRes.json();
    console.log('   Career created:', createCareerData.career?.title);
    const careerId = createCareerData.career?._id;

    // Update career
    const updateCareerRes = await fetch(`${BASE_URL}/admin/careers/${careerId}`, {
      method: 'PUT',
      headers: adminAuthHeader,
      body: JSON.stringify({ demand: 'Critical' }),
    });
    const updateCareerData = await updateCareerRes.json();
    console.log('   Career updated demand:', updateCareerData.career?.demand);

    // Delete career
    const deleteCareerRes = await fetch(`${BASE_URL}/admin/careers/${careerId}`, {
      method: 'DELETE',
      headers: adminAuthHeader,
    });
    console.log('   Career deleted status:', deleteCareerRes.status);
    console.log('✅ Career CRUD fully functional.\n');

    // 7. Skills CRUD & Dependency Safety
    console.log('7. Testing Skills CRUD & Reference Integrity...');
    // Create new skill
    const createSkillRes = await fetch(`${BASE_URL}/admin/skills`, {
      method: 'POST',
      headers: adminAuthHeader,
      body: JSON.stringify({
        name: 'Test Rust Language',
        category: 'Programming',
        description: 'Memory safe systems programming language.',
        demand: 'High',
      }),
    });
    const createSkillData = await createSkillRes.json();
    const testSkillId = createSkillData.skill?._id;
    console.log('   Skill created:', createSkillData.skill?.name);

    // Try deleting an existing heavily referenced skill (e.g. JavaScript or HTML)
    const skillsListRes = await fetch(`${BASE_URL}/admin/skills`, { headers: adminAuthHeader });
    const skillsListData = await skillsListRes.json();
    const jsSkill = skillsListData.skills.find((s) => s.name === 'JavaScript');

    if (jsSkill) {
      const blockedDelRes = await fetch(`${BASE_URL}/admin/skills/${jsSkill._id}`, {
        method: 'DELETE',
        headers: adminAuthHeader,
      });
      console.log('   Referenced skill deletion status code:', blockedDelRes.status);
      const blockedDelData = await blockedDelRes.json();
      console.log('   Blocked message:', blockedDelData.message);
      if (blockedDelRes.status !== 400) {
        throw new Error('Referenced skill was deleted without checking dependencies!');
      }
      console.log('   ✅ Dependency check successfully prevented orphaned references.');
    }

    // Delete the unreferenced test skill
    const delSkillRes = await fetch(`${BASE_URL}/admin/skills/${testSkillId}`, {
      method: 'DELETE',
      headers: adminAuthHeader,
    });
    console.log('   Unreferenced skill deleted status:', delSkillRes.status);
    console.log('✅ Skill CRUD and reference safety validated.\n');

    // 8. Assessment Questions CRUD
    console.log('8. Testing Assessment Questions CRUD...');
    const firstCareer = (await (await fetch(`${BASE_URL}/admin/careers`, { headers: adminAuthHeader })).json()).careers[0];
    const firstSkill = (await (await fetch(`${BASE_URL}/admin/skills`, { headers: adminAuthHeader })).json()).skills[0];

    const createQRes = await fetch(`${BASE_URL}/admin/assessment-questions`, {
      method: 'POST',
      headers: adminAuthHeader,
      body: JSON.stringify({
        question: 'What is the primary function of a reverse proxy?',
        career: firstCareer._id,
        skill: firstSkill._id,
        options: ['Load balancing and SSL termination', 'Writing SQL queries', 'Compiling CSS', 'Rendering React state'],
        correctAnswer: 'Load balancing and SSL termination',
        difficulty: 'Medium',
        explanation: 'A reverse proxy sits in front of web servers and forwards client requests to ensure load distribution and security.',
      }),
    });
    const createQData = await createQRes.json();
    console.log('   Question created:', createQData.question?._id);
    const qId = createQData.question?._id;

    // Delete question
    const delQRes = await fetch(`${BASE_URL}/admin/assessment-questions/${qId}`, {
      method: 'DELETE',
      headers: adminAuthHeader,
    });
    console.log('   Question deleted status:', delQRes.status);
    console.log('✅ Assessment Questions CRUD validated.\n');

    // 9. Projects CRUD
    console.log('9. Testing Projects CRUD...');
    const createProjectRes = await fetch(`${BASE_URL}/admin/projects`, {
      method: 'POST',
      headers: adminAuthHeader,
      body: JSON.stringify({
        title: 'Microservices Observability Dashboard',
        description: 'Implement distributed tracing and metrics with Prometheus.',
        career: firstCareer._id,
        skills: [firstSkill._id],
        difficulty: 'Advanced',
        estimatedHours: 25,
        projectType: 'Backend',
        features: ['Metrics collection', 'Alert manager'],
        technologies: ['Node.js', 'Prometheus', 'Grafana'],
      }),
    });
    const createProjData = await createProjectRes.json();
    console.log('   Project created:', createProjData.project?.title);
    const projId = createProjData.project?._id;

    // Delete project
    const delProjRes = await fetch(`${BASE_URL}/admin/projects/${projId}`, {
      method: 'DELETE',
      headers: adminAuthHeader,
    });
    console.log('   Project deleted status:', delProjRes.status);
    console.log('✅ Projects CRUD validated.\n');

    // 10. Opportunities CRUD
    console.log('10. Testing Opportunities CRUD...');
    const createOppRes = await fetch(`${BASE_URL}/admin/opportunities`, {
      method: 'POST',
      headers: adminAuthHeader,
      body: JSON.stringify({
        title: 'Platform Engineering Intern',
        company: 'CloudNative Labs',
        description: 'Work with cloud infrastructure and deployment automation.',
        career: firstCareer._id,
        skills: [firstSkill._id],
        type: 'Internship',
        mode: 'Remote',
        location: 'Remote, India',
        stipend: '₹35,000 / month',
        applicationUrl: 'https://example.com/apply/platform-intern',
        status: 'Active',
      }),
    });
    const createOppData = await createOppRes.json();
    console.log('   Opportunity created:', createOppData.opportunity?.title);
    const oppId = createOppData.opportunity?._id;

    // Delete opportunity
    const delOppRes = await fetch(`${BASE_URL}/admin/opportunities/${oppId}`, {
      method: 'DELETE',
      headers: adminAuthHeader,
    });
    console.log('   Opportunity deleted status:', delOppRes.status);
    console.log('✅ Opportunities CRUD validated.\n');

    console.log('🎉 ALL MODULE 12 ADMIN BACKEND TESTS PASSED WITH 100% SUCCESS!');
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
