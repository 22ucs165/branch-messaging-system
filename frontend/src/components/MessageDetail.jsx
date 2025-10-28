import React, { useEffect, useState } from 'react';
import { fetchMessage, postResponse, lockMessage, unlockMessage, keepaliveLock } from '../api';

export default function MessageDetail({ messageId, agentName, agentId, branch }) {
  const [message, setMessage] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lockError, setLockError] = useState(null);
  const [keepingAlive, setKeepingAlive] = useState(false);

  // ALL HOOKS MUST COME FIRST - before any returns!
  useEffect(() => {
    if (!messageId) {
      setMessage(null);
      return;
    }
    let mounted = true;
    setLoading(true);
    fetchMessage(messageId)
      .then(m => { 
        if (mounted) {
          setMessage(m);
          setError(null);
        }
      })
      .catch(err => {
        if (mounted) {
          console.error('Failed to fetch message:', err);
          setError('Failed to load message details');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [messageId]);

  // Lock keepalive effect
  useEffect(() => {
    if (!message || message.lockOwnerId !== agentId) return;
    let active = true;
    const interval = setInterval(async () => {
      if (!active) return;
      try {
        setKeepingAlive(true);
        await keepaliveLock(message.id, agentId);
      } catch {}
      finally { setKeepingAlive(false); }
    }, 60 * 1000); // every 60s
    return () => { active = false; clearInterval(interval); };
  }, [message?.id, message?.lockOwnerId, agentId]);

  // NOW we can do conditional returns
  if (!messageId) return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '60px 40px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: 80, marginBottom: 20, opacity: 0.3 }}>👈</div>
      <div style={{ fontSize: 20, color: '#999', fontWeight: '600' }}>Select a message from the list</div>
      <div style={{ fontSize: 14, color: '#ccc', marginTop: 10 }}>Click on any message to view details and respond</div>
    </div>
  );
  
  if (loading) return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '60px 40px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: 60, marginBottom: 20 }}>⏳</div>
      <div style={{ fontSize: 18, color: '#667eea', fontWeight: '600' }}>Loading message...</div>
    </div>
  );
  
  if (error) return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '60px 40px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: 60, marginBottom: 20 }}>❌</div>
      <div style={{ fontSize: 18, color: '#c62828', fontWeight: '600' }}>{error}</div>
    </div>
  );
  
  if (!message) return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '60px 40px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: 60, marginBottom: 20 }}>🔍</div>
      <div style={{ fontSize: 18, color: '#999', fontWeight: '600' }}>Message not found</div>
    </div>
  );

  // Calculate lock status
  const isLockedByMe = message && message.lockOwnerId === agentId;
  const isLocked = message && message.lockOwnerId && !isLockedByMe;

  async function handleRespond() {
    if (!responseText.trim()) {
      alert('Please type a response');
      return;
    }
    try {
      setLoading(true);
      const updated = await postResponse(message.id, responseText, agentName, agentId);
      setMessage(updated);
      setResponseText('');
      setError(null);
    } catch (err) {
      console.error('Failed to send response:', err);
      setError('Failed to send response. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleClaim() {
    try {
      const updated = await lockMessage(message.id, agentId, agentName);
      if (updated.error) {
        setLockError(updated.message || `Locked by ${updated.lockOwnerName}`);
      } else {
        setLockError(null);
        setMessage(updated);
      }
    } catch (e) {
      setLockError('Failed to claim lock');
    }
  }

  async function handleRelease() {
    try {
      const updated = await unlockMessage(message.id, agentId);
      setMessage(updated);
      setLockError(null);
    } catch (e) {
      setLockError('Failed to release lock');
    }
  }

  return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '25px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)',
      overflowY: 'auto'
    }}>
      <h2 style={{ 
        margin: '0 0 20px 0',
        fontSize: 20,
        fontWeight: '700',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        paddingBottom: 15,
        borderBottom: '2px solid #f0f0f0'
      }}>
        💬 Message Details
      </h2>
      <div style={{ 
        padding: 20, 
        border: '2px solid #f0f0f0', 
        borderRadius: 12, 
        background: 'linear-gradient(135deg, #fafafa 0%, #ffffff 100%)' 
      }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: 15,
          marginBottom: 20
        }}>
          <div style={{
            padding: 15,
            background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
            borderRadius: 10,
            border: '2px solid #90caf9'
          }}>
            <div style={{ fontSize: 11, color: '#1976d2', fontWeight: '600', marginBottom: 5 }}>👤 CUSTOMER</div>
            <div style={{ fontSize: 15, fontWeight: '700', color: '#0d47a1' }}>
              {message.customerName || 'Unknown'}
            </div>
          </div>
          <div style={{
            padding: 15,
            background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
            borderRadius: 10,
            border: '2px solid #ce93d8'
          }}>
            <div style={{ fontSize: 11, color: '#7b1fa2', fontWeight: '600', marginBottom: 5 }}>📧 EMAIL</div>
            <div style={{ fontSize: 13, fontWeight: '600', color: '#4a148c', wordBreak: 'break-all' }}>
              {message.customerEmail || 'N/A'}
            </div>
          </div>
        </div>

        <div style={{
          padding: 15,
          background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
          borderRadius: 10,
          border: '2px solid #ffb74d',
          marginBottom: 20
        }}>
          <div style={{ fontSize: 11, color: '#e65100', fontWeight: '600', marginBottom: 5 }}>🕐 RECEIVED</div>
          <div style={{ fontSize: 14, fontWeight: '600', color: '#bf360c' }}>
            {new Date(message.receivedAt).toLocaleString()}
          </div>
        </div>
        
        <div style={{ 
          marginBottom: 20, 
          padding: 18, 
          background: '#fff', 
          borderRadius: 10,
          whiteSpace: 'pre-wrap',
          border: '2px solid #e0e0e0',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.05)'
        }}>
          <div style={{ 
            fontSize: 11, 
            color: '#667eea', 
            fontWeight: '700', 
            marginBottom: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            💬 Message Content
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: '#333' }}>{message.body}</div>
        </div>

        {/* Lock status & controls */}
        <div style={{
          marginBottom: 20,
          padding: 12,
          background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
          borderRadius: 10,
          border: '2px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ fontSize: 13, color: '#555' }}>
            {isLockedByMe && (
              <span>🔒 You hold the lock {message.lockExpiresAt ? `(until ${new Date(message.lockExpiresAt).toLocaleTimeString()})` : ''}</span>
            )}
            {isLocked && (
              <span>⛔ Locked by <strong>{message.lockOwnerName}</strong></span>
            )}
            {!isLocked && !isLockedByMe && (
              <span>🟢 Not locked</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {!isLockedByMe && (
              <button onClick={handleClaim} disabled={!!isLocked} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0e0', fontWeight: 700 }}>
                🔒 Claim
              </button>
            )}
            {isLockedByMe && (
              <button onClick={handleRelease} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e0e0', fontWeight: 700 }}>
                🔓 Release
              </button>
            )}
          </div>
        </div>
        {lockError && (
          <div style={{ marginBottom: 20, padding: 12, background: '#ffebee', color: '#c62828', border: '2px solid #ef5350', borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
            ❌ {lockError}
          </div>
        )}

        <div style={{ 
          marginBottom: 20, 
          padding: 15, 
          background: message.urgentFlag 
            ? 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)' 
            : 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
          borderRadius: 10,
          border: message.urgentFlag ? '2px solid #ef5350' : '2px solid #66bb6a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: '600', marginBottom: 5, color: message.urgentFlag ? '#c62828' : '#2e7d32' }}>
              📊 URGENCY LEVEL
            </div>
            <div style={{ fontSize: 20, fontWeight: '700', color: message.urgentFlag ? '#b71c1c' : '#1b5e20' }}>
              {message.urgentScore}/10
            </div>
          </div>
          {message.urgentFlag && (
            <div style={{
              padding: '10px 20px',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
              color: '#fff',
              borderRadius: 8,
              fontWeight: '700',
              fontSize: 14,
              boxShadow: '0 4px 10px rgba(238,90,111,0.4)'
            }}>
              🔥 URGENT
            </div>
          )}
        </div>

        <div style={{ marginTop: 20, borderTop: '3px solid #f0f0f0', paddingTop: 20 }}>
          <div style={{ 
            fontSize: 11, 
            color: '#667eea', 
            fontWeight: '700', 
            marginBottom: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            📤 Response Section
          </div>
          {message.responded ? (
            <div style={{ 
              padding: 20, 
              background: 'linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%)', 
              borderRadius: 12, 
              border: '3px solid #51cf66',
              boxShadow: '0 4px 12px rgba(81,207,102,0.2)'
            }}>
              <div style={{ 
                marginBottom: 15,
                padding: 12,
                background: 'rgba(255,255,255,0.7)',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: 18,
                  fontWeight: '700'
                }}>
                  ✓
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: '#2e7d32', fontWeight: '600' }}>
                    Responded by <strong>{message.assignedAgent || 'unknown'}</strong>
                  </div>
                  {message.respondedAt && (
                    <div style={{ fontSize: 11, color: '#66bb6a', marginTop: 2 }}>
                      {new Date(message.respondedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ 
                marginTop: 12, 
                whiteSpace: 'pre-wrap', 
                padding: 16, 
                background: '#fff', 
                borderRadius: 8,
                border: '2px solid #a5d6a7',
                fontSize: 14,
                lineHeight: 1.6,
                color: '#333'
              }}>
                {message.responseBody}
              </div>
            </div>
          ) : (
            <div>
              <textarea 
                rows={6} 
                style={{ 
                  width: '100%', 
                  padding: 15, 
                  fontSize: 14,
                  borderRadius: 10,
                  border: '2px solid #e0e0e0',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'all 0.3s',
                  boxSizing: 'border-box'
                }} 
                value={responseText} 
                onChange={e=>setResponseText(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#667eea'}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'}
                placeholder="Type your response here..."
                disabled={loading || !isLockedByMe}
              />
              <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
                <button 
                  onClick={handleRespond}
                  disabled={loading || !responseText.trim() || !isLockedByMe}
                  style={{
                    padding: '12px 30px',
                    fontSize: 15,
                    background: (loading || !responseText.trim() || !isLockedByMe) 
                      ? '#ccc' 
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    cursor: (loading || !responseText.trim() || !isLockedByMe) ? 'not-allowed' : 'pointer',
                    fontWeight: '700',
                    boxShadow: (loading || !responseText.trim()) 
                      ? 'none' 
                      : '0 4px 15px rgba(102,126,234,0.4)',
                    transition: 'all 0.3s',
                    transform: 'translateY(0)'
                  }}
                  onMouseEnter={e => {
                    if (!loading && responseText.trim()) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 20px rgba(102,126,234,0.5)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = (loading || !responseText.trim()) 
                      ? 'none' 
                      : '0 4px 15px rgba(102,126,234,0.4)';
                  }}
                >
                  {loading ? '⏳ Sending...' : '📤 Send Response'}
                </button>
                {!loading && responseText.trim() && isLockedByMe && (
                  <span style={{ fontSize: 12, color: '#51cf66', fontWeight: '600' }}>
                    ✓ Ready to send
                  </span>
                )}
              </div>
              {error && (
                <div style={{ 
                  marginTop: 12, 
                  padding: 12, 
                  background: '#ffebee', 
                  color: '#c62828',
                  borderRadius: 8,
                  border: '2px solid #ef5350',
                  fontSize: 13,
                  fontWeight: '600'
                }}>
                  ❌ {error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
