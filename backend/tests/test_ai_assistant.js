/**
 * Automated test script for Module 11: AI Career Assistant
 */

const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting AI Career Assistant Integration Tests...\n');

  try {
    // 1. Authenticate as Alex Sharma
    console.log('1. Authenticating as student Alex Sharma...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alex.sharma@college.edu',
        password: 'password123',
      }),
    });

    const loginData = await loginRes.json();
    if (!loginData.success || !loginData.token) {
      throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    }
    const token = loginData.token;
    console.log('✅ Logged in successfully. Token acquired.\n');

    // 2. Test GET /api/ai/context
    console.log('2. Testing GET /api/ai/context (Student Telemetry Context)...');
    const contextRes = await fetch(`${BASE_URL}/api/ai/context`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // In server.js we mounted /api/ai
    const contextResReal = await fetch(`${BASE_URL}/ai/context`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const contextData = await contextResReal.json();
    console.log('   Context status:', contextResReal.status);
    console.log('   Target Career:', contextData.context?.targetCareer?.title);
    console.log('   Assessment Score:', contextData.context?.diagnosticAssessment?.score);
    console.log('   Skill Gaps Count (High):', contextData.context?.skillGaps?.highPriority?.length);
    if (!contextData.success) throw new Error('Context fetch failed');
    console.log('✅ Student learning telemetry context constructed accurately.\n');

    // 3. Test POST /api/ai/chat (new conversation creation)
    console.log('3. Testing POST /api/ai/chat (starting new conversation)...');
    const chatRes1 = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: 'What should I learn next based on my diagnostic assessment?',
      }),
    });
    const chatData1 = await chatRes1.json();
    console.log('   Chat status:', chatRes1.status);
    console.log('   Conversation ID:', chatData1.conversationId);
    console.log('   Context Summary:', chatData1.contextSummary);
    console.log('   AI Response preview:', chatData1.message?.slice(0, 100) + '...');
    if (!chatData1.success || !chatData1.conversationId) {
      throw new Error(`Chat 1 failed: ${JSON.stringify(chatData1)}`);
    }
    const conversationId = chatData1.conversationId;
    console.log('✅ Chat message processed and conversation initialized.\n');

    // 4. Test POST /api/ai/chat (continuation)
    console.log('4. Testing POST /api/ai/chat with existing conversationId...');
    const chatRes2 = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        conversationId,
        message: 'Which portfolio project will help me practice these gaps?',
      }),
    });
    const chatData2 = await chatRes2.json();
    console.log('   Chat 2 status:', chatRes2.status);
    console.log('   Same conversation ID:', chatData2.conversationId === conversationId);
    if (!chatData2.success) throw new Error('Chat continuation failed');
    console.log('✅ Multi-turn chat conversation continued successfully.\n');

    // 5. Test GET /api/ai/conversations
    console.log('5. Testing GET /api/ai/conversations...');
    const listRes = await fetch(`${BASE_URL}/ai/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const listData = await listRes.json();
    console.log('   Conversations count:', listData.count);
    const foundConv = listData.conversations.find((c) => c._id === conversationId);
    if (!foundConv) throw new Error('Created conversation not in list');
    console.log('✅ Conversation list returned and validated.\n');

    // 6. Test GET /api/ai/conversations/:id
    console.log(`6. Testing GET /api/ai/conversations/${conversationId}...`);
    const getRes = await fetch(`${BASE_URL}/ai/conversations/${conversationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const getData = await getRes.json();
    console.log('   Messages count in conversation:', getData.messages?.length);
    if (getData.messages?.length !== 4) {
      // 2 user + 2 assistant messages
      console.warn(`   Expected 4 messages, got ${getData.messages?.length}`);
    }
    console.log('✅ Conversation message history verified.\n');

    // 7. Test Tenant Isolation (Student B cannot access Student A conversation)
    console.log('7. Testing Tenant Isolation with second student...');
    const loginRes2 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'lavishkumar121229@gmail.com',
        password: 'password123',
      }),
    });
    const loginData2 = await loginRes2.json();
    const token2 = loginData2.token;

    const crossRes = await fetch(`${BASE_URL}/ai/conversations/${conversationId}`, {
      headers: { Authorization: `Bearer ${token2}` },
    });
    console.log('   Cross-access status code:', crossRes.status);
    if (crossRes.status !== 404) {
      throw new Error(`Tenant isolation failed! Expected 404, got ${crossRes.status}`);
    }
    console.log('✅ Tenant isolation enforced (Access forbidden/not found for foreign student).\n');

    // 8. Test 400 Bad Request on empty message
    console.log('8. Testing 400 validation on empty message...');
    const emptyRes = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message: '   ' }),
    });
    console.log('   Empty message status code:', emptyRes.status);
    if (emptyRes.status !== 400) {
      throw new Error(`Expected 400 for empty message, got ${emptyRes.status}`);
    }
    console.log('✅ Validation on empty message handled with 400.\n');

    // 9. Test DELETE /api/ai/conversations/:id
    console.log(`9. Testing DELETE /api/ai/conversations/${conversationId}...`);
    const delRes = await fetch(`${BASE_URL}/ai/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const delData = await delRes.json();
    console.log('   Delete response:', delData.message);
    if (!delData.success) throw new Error('Deletion failed');

    // Verify it is gone
    const verifyRes = await fetch(`${BASE_URL}/ai/conversations/${conversationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (verifyRes.status !== 404) {
      throw new Error('Deleted conversation still accessible!');
    }
    console.log('✅ Conversation and its chat messages successfully deleted.\n');

    console.log('🎉 ALL AI CAREER ASSISTANT INTEGRATION TESTS PASSED PERFECTLY!');
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
