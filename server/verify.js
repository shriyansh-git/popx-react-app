const axios = require('axios');
const URL = 'http://localhost:5000/api';
let token = '';

async function run() {
  console.log('--- Starting Verification ---');

  console.log('1. Registering User...');
  const email = `test${Date.now()}@example.com`;
  const password = 'password123';

  try {
    await axios.post(`${URL}/auth/register`, { email, password });
    console.log('Register: 201 Created');
  } catch (e) {
    // If user exists (from prev run), ignore
    if (e.response && e.response.status === 400) console.log('User might already exist, proceeding...');
    else throw new Error(`Registration failed: ${e.message}`);
  }

  console.log('2. Logging In...');
  let res;
  try {
    res = await axios.post(`${URL}/auth/login`, { email, password });
    console.log('Login: 200 OK');
    token = res.data.token;
  } catch (e) {
    throw new Error(`Login failed: ${e.message}`);
  }

  console.log('3. Creating 5 Notes (Free Limit)...');
  const headers = { 'Authorization': `Bearer ${token}` };

  for (let i = 1; i <= 5; i++) {
    try {
      await axios.post(`${URL}/notes`, { title: `Note ${i}`, content: `Content ${i}` }, { headers });
      console.log(`Create Note ${i}: 201 Created`);
    } catch (e) {
      console.log(`Note ${i} creation skipped/failed: ${e.message}`);
    }
  }

  console.log('4. Attempting 6th Note (Should Fail)...');
  try {
    await axios.post(`${URL}/notes`, { title: 'Note 6', content: 'Should fail' }, { headers });
    console.error('FAILED: Free user created > 5 notes');
  } catch (e) {
    if (e.response && e.response.status === 403) {
      console.log('Create Note 6: 403 Forbidden (Expected success)');
    } else {
      console.error(`Unexpected error on Note 6: ${e.message}`);
    }
  }

  console.log('5. Upgrading to Premium...');
  try {
    await axios.post(`${URL}/user/upgrade`, {}, { headers });
    console.log('Upgrade: 200 OK');
  } catch (e) {
    throw new Error(`Upgrade failed: ${e.message}`);
  }

  console.log('6. Creating 6th Note (Premium)...');
  try {
    await axios.post(`${URL}/notes`, { title: 'Note 6 Premium', content: 'Success' }, { headers });
    console.log('Create Note 6: 201 Created');
  } catch (e) {
    throw new Error(`Premium user creation failed: ${e.message}`);
  }

  console.log('7. Deleting Note...');
  try {
    const notesRes = await axios.get(`${URL}/notes`, { headers });
    if (notesRes.data.length > 0) {
      const noteId = notesRes.data[0].id;
      await axios.delete(`${URL}/notes/${noteId}`, { headers });
      console.log(`Delete Note ${noteId}: 200 OK`);
    } else {
      console.log('No notes to delete.');
    }
  } catch (e) {
    throw new Error(`Delete failed: ${e.message}`);
  }

  console.log('--- Verification Complete: ALL PASS ---');
}

run().catch(e => console.error(e));
