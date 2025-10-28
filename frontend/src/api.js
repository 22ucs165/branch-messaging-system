const BASE = process.env.BACKEND_URL || 'http://localhost:4002';

export async function fetchMessages(filters = {}) {
  const params = new URLSearchParams(filters).toString();
  const res = await fetch(`${BASE}/api/messages${params ? '?' + params : ''}`);
  return res.json();
}

export async function fetchMessage(id) {
  const res = await fetch(`${BASE}/api/messages/${id}`);
  return res.json();
}

export async function postResponse(id, responseBody, agentName) {
  const res = await fetch(`${BASE}/api/messages/${id}/respond`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ responseBody, agentName })
  });
  return res.json();
}
