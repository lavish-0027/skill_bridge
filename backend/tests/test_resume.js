import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://127.0.0.1:5000/api';

// Helper to generate a valid text-based PDF buffer with custom content
function createMinimalTextPdf(textContent) {
  // Safe single-stream PDF structure with uncompressed text stream
  const escapedText = textContent
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

  // Split lines into BT/Tj instructions
  const lines = escapedText.split('\n');
  let streamBody = 'BT\n/F1 12 Tf\n50 750 Td\n14 TL\n';
  for (const line of lines) {
    streamBody += `(${line}) '\n`;
  }
  streamBody += 'ET\n';

  const streamLength = Buffer.byteLength(streamBody, 'utf8');

  const pdfString = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>
endobj
4 0 obj
<< /Length ${streamLength} >>
stream
${streamBody}endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000${(310 + streamLength).toString().padStart(3, '0')} 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
${400 + streamLength}
%%EOF`;

  return Buffer.from(pdfString, 'utf8');
}

// Helper to generate a minimal PDF with NO selectable text (empty stream)
function createEmptyTextPdf() {
  const streamBody = '';
  const streamLength = 0;
  const pdfString = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 0 >>
stream
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000310 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
400
%%EOF`;
  return Buffer.from(pdfString, 'utf8');
}

async function runTests() {
  console.log('🧪 Starting Resume & ATS Analyzer API Test Suite...\n');

  // 1. Authenticate as Lavish Kumar
  console.log('1. Authenticating as Lavish Kumar (lavishkumar121229@gmail.com)...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'lavishkumar121229@gmail.com',
      password: 'password123',
    }),
  });

  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    throw new Error(`Login failed: ${loginData.message}`);
  }
  const token = loginData.token;
  console.log(`   ✅ Logged in successfully. Token received.\n`);

  // 2. Test: Upload real text-based PDF resume
  console.log('2. Testing real PDF resume upload & ATS parsing...');
  const resumeText = `LAVISH KUMAR
Email: lavishkumar121229@gmail.com | Phone: +91 9876543210
GitHub: https://github.com/lavishkumar | LinkedIn: https://linkedin.com/in/lavishkumar

TECHNICAL SKILLS
- Languages & Frameworks: React.js, JavaScript, HTML5, CSS3, Tailwind CSS, Node.js, Express.js
- Databases & Tools: MongoDB, SQL, Git, REST API, Docker

PROJECTS
• SkillBridge Web Platform: Architected and developed a full-stack career readiness portal using React.js, Tailwind CSS, Node.js, and MongoDB. Implemented responsive layouts and reduced load time by 30%.
• Campus Event Manager: Designed and deployed a RESTful API backend handling 500+ daily student registrations with atomic MongoDB transactions.

EDUCATION
B.Tech in Computer Science and Engineering
ABC Institute of Technology | 2023 - 2027 | CGPA: 8.75 / 10

EXPERIENCE
Frontend Developer Intern
Developed and maintained 15+ reusable React components. Collaborated with senior engineers and optimized bundle size.`;

  const validPdfBuffer = createMinimalTextPdf(resumeText);
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);

  // Construct multipart/form-data body
  const preBuffer = Buffer.from(
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="resume"; filename="Lavish_Kumar_Resume.pdf"\r\n` +
    `Content-Type: application/pdf\r\n\r\n`
  );
  const postBuffer = Buffer.from(`\r\n--${boundary}--\r\n`);
  const multipartBody = Buffer.concat([preBuffer, validPdfBuffer, postBuffer]);

  const uploadRes = await fetch(`${BASE_URL}/resumes/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
    },
    body: multipartBody,
  });

  const uploadData = await uploadRes.json();
  console.log(`   Upload Status: HTTP ${uploadRes.status}`);

  if (!uploadRes.ok) {
    console.error('   ❌ Upload failed:', uploadData);
    process.exit(1);
  }

  console.log(`   ✅ Upload succeeded!`);
  console.log(`   - File Name: "${uploadData.data.fileName}"`);
  console.log(`   - Target Career: "${uploadData.data.targetCareerTitle}"`);
  console.log(`   - ATS Score: ${uploadData.data.atsScore}/100`);
  console.log(`   - Detected Skills count: ${uploadData.data.detectedSkills.length}`);
  console.log(`     Skills: ${uploadData.data.detectedSkills.map(s => s.name).join(', ')}`);
  console.log(`   - Matched Keywords: ${uploadData.data.matchedKeywords.join(', ')}`);
  console.log(`   - Missing Keywords: ${uploadData.data.missingKeywords.join(', ') || 'None'}`);
  console.log(`   - Detected Projects count: ${uploadData.data.detectedProjects.length}`);
  console.log(`   - Detected Education:`, uploadData.data.detectedEducation);
  console.log(`   - Action Verbs: ${uploadData.data.actionVerbs.join(', ')}`);
  console.log(`   - Category Breakdown:`, uploadData.data.categoryScores);
  console.log(`   - Suggestions count: ${uploadData.data.suggestions.length}`);

  // 3. Test: Fetch latest resume analysis
  console.log('\n3. Testing GET /api/resumes/latest...');
  const latestRes = await fetch(`${BASE_URL}/resumes/latest`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const latestData = await latestRes.json();
  if (latestRes.ok && latestData.data && latestData.data.fileName === 'Lavish_Kumar_Resume.pdf') {
    console.log(`   ✅ Retrieved latest resume analysis: "${latestData.data.fileName}" (Score: ${latestData.data.atsScore}/100)`);
  } else {
    console.error('   ❌ Failed to retrieve latest analysis:', latestData);
    process.exit(1);
  }

  // 4. Test: Upload scanned/empty PDF with no extractable text
  console.log('\n4. Testing upload of empty/scanned PDF (no selectable text)...');
  const emptyPdfBuffer = createEmptyTextPdf();
  const emptyBoundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const emptyPre = Buffer.from(
    `--${emptyBoundary}\r\n` +
    `Content-Disposition: form-data; name="resume"; filename="scanned_resume.pdf"\r\n` +
    `Content-Type: application/pdf\r\n\r\n`
  );
  const emptyPost = Buffer.from(`\r\n--${emptyBoundary}--\r\n`);
  const emptyBody = Buffer.concat([emptyPre, emptyPdfBuffer, emptyPost]);

  const emptyRes = await fetch(`${BASE_URL}/resumes/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${emptyBoundary}`,
    },
    body: emptyBody,
  });

  const emptyData = await emptyRes.json();
  console.log(`   Empty PDF Response: HTTP ${emptyRes.status} — "${emptyData.message}"`);
  if (emptyRes.status === 400 && emptyData.message.includes('selectable text')) {
    console.log(`   ✅ Scanned/empty PDF correctly rejected with expected 400 error!`);
  } else {
    console.error(`   ❌ Unexpected response for scanned PDF:`, emptyData);
    process.exit(1);
  }

  // 5. Test: Upload invalid non-PDF file (.txt)
  console.log('\n5. Testing upload of invalid file type (.txt)...');
  const txtBoundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const txtBody = Buffer.from(
    `--${txtBoundary}\r\n` +
    `Content-Disposition: form-data; name="resume"; filename="resume.txt"\r\n` +
    `Content-Type: text/plain\r\n\r\n` +
    `This is not a pdf file.` +
    `\r\n--${txtBoundary}--\r\n`
  );

  const txtRes = await fetch(`${BASE_URL}/resumes/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${txtBoundary}`,
    },
    body: txtBody,
  });

  const txtData = await txtRes.json();
  console.log(`   Invalid file Response: HTTP ${txtRes.status} — "${txtData.message}"`);
  if (txtRes.status === 400 && txtData.message.includes('Only PDF files')) {
    console.log(`   ✅ Non-PDF upload correctly rejected!`);
  } else {
    console.error(`   ❌ Unexpected response for invalid file:`, txtData);
    process.exit(1);
  }

  console.log('\n🎉 ALL RESUME ANALYZER BACKEND TESTS PASSED SUCCESSFULLY!');
}

runTests().catch((err) => {
  console.error('❌ Test suite failed:', err);
  process.exit(1);
});
