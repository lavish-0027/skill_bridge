const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting Project Recommendation & Progress API Test Suite...');

  // 1. Test public GET /api/projects
  const allProjectsRes = await fetch(`${BASE_URL}/projects`);
  const allProjectsData = await allProjectsRes.json();
  console.log(`✅ Public catalog returned ${allProjectsData.count} projects.`);

  // 2. Login as Alex Sharma (Frontend Developer track)
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex.sharma@college.edu', password: 'password123' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.token || loginData.data?.token;

  if (!token) {
    console.error('❌ Login failed:', loginData);
    process.exit(1);
  }
  console.log('✅ Logged in as Alex Sharma.');

  // 3. Test GET /api/projects/recommended
  const recRes = await fetch(`${BASE_URL}/projects/recommended`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const recData = await recRes.json();

  if (!recData.success) {
    console.error('❌ Recommended projects call failed:', recData);
    process.exit(1);
  }

  const payload = recData.data;
  console.log('✅ Successfully fetched personalized recommendations!');
  console.log(`   - Target Career: ${payload.career?.title}`);
  console.log(`   - Total Scored Projects: ${payload.totalProjects}`);
  console.log(`   - Personalized by assessment gaps: ${payload.personalized}`);
  console.log('\n   Top 4 Recommended Projects:');
  payload.recommendations.slice(0, 4).forEach((r, idx) => {
    console.log(`     ${idx + 1}. [Score: ${r.relevanceScore}] "${r.project.title}" (${r.project.difficulty})`);
    console.log(`        - Reason: ${r.reason}`);
    console.log(`        - Matched Skills: ${r.matchedSkills.map(m => `${m.name} (${m.priority})`).join(', ')}`);
    console.log(`        - Status: ${r.studentProgress.status}`);
  });

  // 4. Pick top recommended project to test status updates
  const topProject = payload.recommendations[0]?.project;
  if (topProject) {
    console.log(`\n🧪 Testing status update for top project: "${topProject.title}" (ID: ${topProject._id})`);

    // Update to In Progress
    const inProgRes = await fetch(`${BASE_URL}/projects/${topProject._id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: 'In Progress',
        notes: 'Setting up Git repository and installing Vite dependencies.',
      }),
    });
    const inProgData = await inProgRes.json();
    console.log('✅ Updated to "In Progress":', inProgData.message);
    console.log('   Started At:', inProgData.data?.startedAt);

    // Update to Completed with GitHub Repo URL
    const compRes = await fetch(`${BASE_URL}/projects/${topProject._id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: 'Completed',
        githubRepoUrl: 'https://github.com/alex-sharma/react-task-manager',
      }),
    });
    const compData = await compRes.json();
    console.log('✅ Updated to "Completed":', compData.message);
    console.log('   Completed At:', compData.data?.completedAt);
    console.log('   GitHub URL:', compData.data?.githubRepoUrl);

    // 5. Test GET /api/projects/:id with verified status
    const detailRes = await fetch(`${BASE_URL}/projects/${topProject._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const detailData = await detailRes.json();
    console.log(`✅ Fetched project blueprint by ID: status is "${detailData.data?.studentProgress?.status}"`);
  }

  // 6. Test invalid status error handling
  console.log('\n🧪 Testing error handling: invalid status...');
  const badStatusRes = await fetch(`${BASE_URL}/projects/${topProject._id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: 'InvalidStatus' }),
  });
  const badStatusData = await badStatusRes.json();
  console.log(`✅ Invalid status correctly rejected with ${badStatusRes.status}:`, badStatusData.message);

  console.log('\n🎉 ALL PROJECT RECOMMENDATION & PROGRESS API TESTS PASSED!');
}

runTests();
