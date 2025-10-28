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

export async function postResponse(id, responseBody, agentName, agentId) {
  const res = await fetch(`${BASE}/api/messages/${id}/respond`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ responseBody, agentName, agentId })
  });
  return res.json();
}

export async function lockMessage(id, agentId, agentName, ttlMs) {
  const res = await fetch(`${BASE}/api/messages/${id}/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentId, agentName, ttlMs })
  });
  return res.json();
}

export async function unlockMessage(id, agentId) {
  const res = await fetch(`${BASE}/api/messages/${id}/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentId })
  });
  return res.json();
}

export async function keepaliveLock(id, agentId, ttlMs) {
  const res = await fetch(`${BASE}/api/messages/${id}/keepalive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentId, ttlMs })
  });
  return res.json();
}
