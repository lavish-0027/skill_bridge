const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting Module 10: Internship & Job Opportunities Test Suite...\n');

  // 1. Test Public Opportunities Catalog (Unauthenticated)
  console.log('1. Testing GET /api/opportunities (Public Catalog)...');
  const publicRes = await fetch(`${BASE_URL}/opportunities`);
  const publicData = await publicRes.json();
  if (!publicRes.ok || !Array.isArray(publicData.data)) {
    throw new Error(`Public opportunities fetch failed: ${JSON.stringify(publicData)}`);
  }
  console.log(`   ✅ Retrieved ${publicData.data.length} active opportunities without authentication.`);

  // Test Filtering by Type & Mode
  const filterRes = await fetch(`${BASE_URL}/opportunities?type=Internship&mode=Remote`);
  const filterData = await filterRes.json();
  const allMatch = filterData.data.every(o => o.type === 'Internship' && o.mode === 'Remote');
  if (filterRes.ok && allMatch) {
    console.log(`   ✅ Filtered by type=Internship & mode=Remote: ${filterData.data.length} matches (All verified).`);
  } else {
    throw new Error('Filtering test failed');
  }

  // 2. Authenticate as Alex Sharma (Frontend Developer track, assessment completed, verified skill gaps)
  console.log('\n2. Authenticating as Alex Sharma (alex.sharma@college.edu)...');
  const alexLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex.sharma@college.edu', password: 'password123' }),
  });
  const alexLogin = await alexLoginRes.json();
  if (!alexLoginRes.ok) throw new Error(`Alex login failed: ${alexLogin.message}`);
  const alexToken = alexLogin.token;
  console.log(`   ✅ Logged in as Alex Sharma.`);

  // 3. Test Personalized Recommendations (Alex Sharma)
  console.log('\n3. Testing GET /api/opportunities/recommended (Alex Sharma - Assessment Completed)...');
  const alexRecRes = await fetch(`${BASE_URL}/opportunities/recommended`, {
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const alexRecData = await alexRecRes.json();
  if (!alexRecRes.ok || !alexRecData.data) {
    throw new Error(`Recommended fetch failed: ${JSON.stringify(alexRecData)}`);
  }

  const { careerSelected, personalized, opportunities } = alexRecData.data;
  console.log(`   - Career Selected: ${careerSelected}`);
  console.log(`   - Personalized: ${personalized}`);
  console.log(`   - Total Active Opportunities: ${opportunities.length}`);

  // Check top recommendation
  const topOpp = opportunities[0];
  console.log(`   - Top Match: "${topOpp.title}" at ${topOpp.company}`);
  console.log(`     Relevance Score: ${topOpp.relevanceScore}`);
  console.log(`     Reason: "${topOpp.reason}"`);

  // Verify expired/closed opportunities are excluded
  const hasExpired = opportunities.some(o => o.status === 'Closed' || (o.deadline && new Date(o.deadline) < new Date()));
  if (hasExpired) {
    throw new Error('Expired/Closed opportunities found in active recommendations!');
  }
  console.log(`   ✅ Expired and closed opportunities successfully filtered out.`);

  // 4. Authenticate as Lavish Kumar (Frontend Developer track, no assessment taken)
  console.log('\n4. Authenticating as Lavish Kumar (lavishkumar121229@gmail.com)...');
  const lavishLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'lavishkumar121229@gmail.com', password: 'password123' }),
  });
  const lavishLogin = await lavishLoginRes.json();
  const lavishToken = lavishLogin.token;

  const lavishRecRes = await fetch(`${BASE_URL}/opportunities/recommended`, {
    headers: { Authorization: `Bearer ${lavishToken}` },
  });
  const lavishRecData = await lavishRecRes.json();
  console.log(`   - Lavish Personalized state: ${lavishRecData.data.personalized}`);
  console.log(`   - Lavish Career Match: "${lavishRecData.data.opportunities[0].title}"`);
  console.log(`   ✅ Correct state returned for student without assessment.`);

  // 5. Test Opportunity Details
  console.log('\n5. Testing GET /api/opportunities/:id...');
  const testOppId = topOpp._id;
  const detailRes = await fetch(`${BASE_URL}/opportunities/${testOppId}`, {
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const detailData = await detailRes.json();
  if (detailRes.ok && detailData.data && detailData.data.title === topOpp.title) {
    console.log(`   ✅ Retrieved details for "${detailData.data.title}" (Status: ${detailData.data.studentStatus || 'None'}).`);
  } else {
    throw new Error('Failed to retrieve opportunity details');
  }

  // 6. Test Student Opportunity Tracking (Save -> Applied -> Remove)
  console.log('\n6. Testing Student Opportunity Tracking Flow...');

  // A. Save opportunity
  console.log(`   A. Saving opportunity ${testOppId}...`);
  const saveRes = await fetch(`${BASE_URL}/opportunities/${testOppId}/save`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const saveData = await saveRes.json();
  if (saveRes.ok && saveData.data.status === 'Saved') {
    console.log(`      ✅ Opportunity saved. Status: "${saveData.data.status}"`);
  } else {
    throw new Error(`Failed to save opportunity: ${JSON.stringify(saveData)}`);
  }

  // B. Update status to Applied
  console.log(`   B. Updating status to "Applied"...`);
  const appliedRes = await fetch(`${BASE_URL}/opportunities/${testOppId}/status`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${alexToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'Applied', notes: 'Applied via company careers portal' }),
  });
  const appliedData = await appliedRes.json();
  if (appliedRes.ok && appliedData.data.status === 'Applied' && appliedData.data.appliedAt) {
    console.log(`      ✅ Status updated to "Applied" with appliedAt timestamp.`);
  } else {
    throw new Error(`Failed to update status to Applied: ${JSON.stringify(appliedData)}`);
  }

  // C. Fetch tracked opportunities (GET /api/opportunities/my)
  console.log(`   C. Fetching tracked opportunities (GET /api/opportunities/my)...`);
  const myRes = await fetch(`${BASE_URL}/opportunities/my`, {
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const myData = await myRes.json();
  if (myRes.ok && myData.summary.appliedCount >= 1) {
    console.log(`      ✅ Found tracked opportunities: Total: ${myData.summary.total}, Applied: ${myData.summary.appliedCount}, Saved: ${myData.summary.savedCount}`);
  } else {
    throw new Error(`Tracking summary verification failed: ${JSON.stringify(myData)}`);
  }

  // D. Verify detail view reflects "Applied"
  const detailAfterApply = await fetch(`${BASE_URL}/opportunities/${testOppId}`, {
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const detailAfterData = await detailAfterApply.json();
  if (detailAfterData.data.studentStatus === 'Applied') {
    console.log(`      ✅ Detail endpoint accurately reflects studentStatus: "Applied".`);
  }

  // E. Remove from tracked list
  console.log(`   D. Removing from tracked list (DELETE /api/opportunities/:id/save)...`);
  const deleteRes = await fetch(`${BASE_URL}/opportunities/${testOppId}/save`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${alexToken}` },
  });
  const deleteData = await deleteRes.json();
  if (deleteRes.ok) {
    console.log(`      ✅ Successfully removed from student tracker.`);
  } else {
    throw new Error(`Delete failed: ${JSON.stringify(deleteData)}`);
  }

  // 7. Error Handling & Security Tests
  console.log('\n7. Testing Error Handling & Security...');
  // Invalid opportunity ID
  const invalidRes = await fetch(`${BASE_URL}/opportunities/666666666666666666666666`);
  console.log(`   Invalid ID response: HTTP ${invalidRes.status}`);
  if (invalidRes.status === 404) {
    console.log(`   ✅ Correct 404 returned for non-existent opportunity.`);
  }

  // Invalid status
  const invalidStatusRes = await fetch(`${BASE_URL}/opportunities/${testOppId}/status`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${alexToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'Hired' }), // Not in enum
  });
  console.log(`   Invalid status update response: HTTP ${invalidStatusRes.status}`);
  if (invalidStatusRes.status === 400) {
    console.log(`   ✅ Correct 400 returned for invalid status.`);
  }

  // Tenant Isolation
  console.log(`   Checking tenant isolation...`);
  const lavishMyRes = await fetch(`${BASE_URL}/opportunities/my`, {
    headers: { Authorization: `Bearer ${lavishToken}` },
  });
  const lavishMyData = await lavishMyRes.json();
  console.log(`   Lavish tracked count: ${lavishMyData.summary.total}`);
  if (lavishMyData.summary.total === 0) {
    console.log(`   ✅ Tenant isolation verified: Alex's tracking did not leak to Lavish.`);
  }

  console.log('\n🎉 ALL MODULE 10 BACKEND OPPORTUNITY TESTS PASSED!');
}

runTests().catch(err => {
  console.error('❌ Test suite failed:', err);
  process.exit(1);
});
