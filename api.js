// js/api.js
const BASE_URL = 'http://localhost:3000/api';

const api = {
  async get(path) {
    const res = await fetch(BASE_URL + path);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || json.error || 'Request failed');
    // Support both { data: [...] } and direct array responses
    return json.data !== undefined ? json.data : json;
  },
  async post(path, body) {
    const res = await fetch(BASE_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || json.error || 'Request failed');
    return json;
  },
  async put(path, body) {
    const res = await fetch(BASE_URL + path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || json.error || 'Request failed');
    return json;
  },
  async delete(path) {
    const res = await fetch(BASE_URL + path, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || json.error || 'Request failed');
    return json;
  }
};

function requireLogin() {
  if (!localStorage.getItem('lcms_admin')) {
    window.location.href = 'login.html';
  }
}

function logout() {
  localStorage.removeItem('lcms_admin');
  window.location.href = 'login.html';
}

function showMsg(elId, msg, type) {
  const el = document.getElementById(elId);
  if (!el) return;
  const icon = type === 'success' ? '✅' : '❌';
  el.innerHTML = `${icon} ${msg}`;
  el.className = `alert alert-${type}`;
  setTimeout(() => { el.className = 'alert hidden'; }, 4000);
}