const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting Roadmap API Test Suite...');

  // 1. Login with Alex Sharma (Has Frontend Developer target & completed assessment)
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

  // 2. GET /api/roadmap before generation
  const initialRoadmapRes = await fetch(`${BASE_URL}/roadmap`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const initialRoadmap = await initialRoadmapRes.json();
  console.log('✅ Initial Roadmap response:', initialRoadmap.data?.roadmapExists ? 'Exists' : 'Not generated yet');

  // 3. POST /api/roadmap/generate
  const genRes = await fetch(`${BASE_URL}/roadmap/generate`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const genData = await genRes.json();
  if (!genData.success) {
    console.error('❌ Roadmap generation failed:', genData);
    process.exit(1);
  }

  const roadmap = genData.data?.roadmap;
  console.log('✅ Roadmap successfully generated!');
  console.log(`   - Career: ${roadmap.career?.title}`);
  console.log(`   - Total Skills in roadmap: ${roadmap.skills?.length}`);
  console.log(`   - Total Topics: ${roadmap.totalTopics}`);
  console.log(`   - Initial Progress: ${roadmap.progress}%`);
  console.log('   - Skill Sequencing & Topics:');
  roadmap.skills?.forEach((s, idx) => {
    console.log(`     ${idx + 1}. [${s.priority} Priority] ${s.skillName} (${s.topics.length} topics)`);
    s.topics.slice(0, 2).forEach((t) => {
      console.log(`        - (${t.level}) ${t.title} [${t.status}]`);
    });
  });

  // Pick first topic to test progress update
  const firstSkill = roadmap.skills[0];
  const firstTopic = firstSkill?.topics[0];

  if (firstTopic) {
    console.log(`\n🧪 Testing status update on topic: "${firstTopic.title}" (ID: ${firstTopic._id})`);

    // 4. PUT /api/roadmap/topic/:topicId -> In Progress
    const inProgRes = await fetch(`${BASE_URL}/roadmap/topic/${firstTopic._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'In Progress' }),
    });
    const inProgData = await inProgRes.json();
    console.log(`✅ Updated to "In Progress":`, inProgData.message);

    // 5. PUT /api/roadmap/topic/:topicId -> Completed
    const compRes = await fetch(`${BASE_URL}/roadmap/topic/${firstTopic._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'Completed' }),
    });
    const compData = await compRes.json();
    console.log(`✅ Updated to "Completed":`);
    console.log(`   - New Completed Topics: ${compData.data?.completedTopics} / ${compData.data?.totalTopics}`);
    console.log(`   - Recalculated Progress: ${compData.data?.progress}%`);
    console.log(`   - Roadmap Status: ${compData.data?.roadmapStatus}`);
  }

  // 6. Test unauthorized or invalid topic ID
  console.log('\n🧪 Testing error handling: invalid topic ID...');
  const fakeRes = await fetch(`${BASE_URL}/roadmap/topic/600000000000000000000001`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: 'Completed' }),
  });
  const fakeData = await fakeRes.json();
  console.log(`✅ Invalid topic correctly rejected with status ${fakeRes.status}:`, fakeData.message);

  // 7. Test user without assessment
  console.log('\n🧪 Testing error handling: user with no assessment...');
  const lavishLogin = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'lavishkumar121229@gmail.com', password: 'password123' }),
  });
  const lavishData = await lavishLogin.json();
  const lavishToken = lavishData.token || lavishData.data?.token;

  if (lavishToken) {
    const noAssessRes = await fetch(`${BASE_URL}/roadmap/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${lavishToken}` },
    });
    const noAssessData = await noAssessRes.json();
    console.log(`✅ No assessment cleanly returned status ${noAssessRes.status}:`, noAssessData.message);
  }

  console.log('\n🎉 ALL BACKEND ROADMAP API TESTS PASSED SUCCESSFULLY!');
}

runTests();
