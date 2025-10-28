import React, { useEffect, useState } from 'react';
import MessageList from './MessageList';
import MessageDetail from './MessageDetail';
import socket, { joinAgentsRoom } from '../socket';
import { fetchMessages } from '../api';

export default function AgentPortal() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [agentName, setAgentName] = useState('Agent-' + Math.floor(Math.random()*900 + 100));
  const [agentId] = useState(() => {
    // sticky id per browser session
    const key = 'agentId';
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = 'agent-' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(key, id);
    return id;
  });
  const [branch, setBranch] = useState(() => localStorage.getItem('agentBranch') || 'general');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Socket connection handlers
    socket.on('connect', () => {
      setConnected(true);
      joinAgentsRoom({ branch });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    // Join agents room if already connected
    if (socket.connected) {
      setConnected(true);
      joinAgentsRoom({ branch });
    }

    // Load initial messages
    async function load() {
      try {
        setLoading(true);
        const msgs = await fetchMessages({ branch });
        setMessages(msgs);
        if (msgs.length > 0) setSelected(msgs[0].id);
        setError(null);
      } catch (err) {
        console.error('Failed to load messages:', err);
        setError('Failed to load messages. Please check backend connection.');
      } finally {
        setLoading(false);
      }
    }
    load();

    // Listen for new messages
    socket.on('new-message', (msg) => {
      console.log('📩 Received new message:', msg);
      setMessages(prev => [msg, ...prev]);
    });

    // Listen for message updates
    socket.on('update-message', (msg) => {
      console.log('🔄 Message updated:', msg);
      setMessages(prev => prev.map(m => m.id === msg.id ? msg : m));
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('new-message');
      socket.off('update-message');
    };
  }, [branch]);

  return (
    <div>
      <div style={{ 
        marginBottom: 20, 
        padding: '16px 20px', 
        background: connected 
          ? 'linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%)' 
          : 'linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%)', 
        borderRadius: '12px',
        border: connected ? '2px solid #28a745' : '2px solid #dc3545',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: connected ? '#28a745' : '#dc3545',
            boxShadow: connected 
              ? '0 0 10px rgba(40,167,69,0.6)' 
              : '0 0 10px rgba(220,53,69,0.6)',
            animation: connected ? 'pulse 2s infinite' : 'none'
          }} />
          <div>
            <strong style={{ fontSize: '16px', color: '#333' }}>
              {connected ? '✅ Connected to Server' : '❌ Disconnected from Server'}
            </strong>
            {error && <div style={{ color: '#dc3545', marginTop: 4, fontSize: '13px' }}>{error}</div>}
          </div>
        </div>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          background: 'rgba(255,255,255,0.7)',
          padding: '8px 16px',
          borderRadius: '8px',
          border: '1px solid rgba(0,0,0,0.1)'
        }}>
          <span style={{ fontSize: '14px', color: '#666' }}>👤</span>
          <input 
            value={agentName} 
            onChange={(e)=>setAgentName(e.target.value)}
            style={{ 
              border: 'none',
              background: 'transparent',
              fontSize: '14px',
              fontWeight: '600',
              color: '#333',
              outline: 'none',
              width: '120px'
            }}
            placeholder="Agent Name"
          />
          <span style={{ fontSize: '14px', color: '#666', marginLeft: 8 }}>🏢</span>
          <select
            value={branch}
            onChange={(e)=>{ setBranch(e.target.value); localStorage.setItem('agentBranch', e.target.value); }}
            style={{
              border: '1px solid #e0e0e0',
              background: '#fff',
              fontSize: 13,
              fontWeight: 600,
              color: '#333',
              borderRadius: 8,
              padding: '6px 10px'
            }}
            title="Branch"
          >
            <option value="general">General</option>
            <option value="north">North</option>
            <option value="south">South</option>
            <option value="east">East</option>
            <option value="west">West</option>
          </select>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ width: 380 }}>
          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              background: '#f8f9fa',
              borderRadius: '12px',
              color: '#666'
            }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>⏳</div>
              <div>Loading messages...</div>
            </div>
          ) : (
            <MessageList messages={messages} onSelect={(id)=>setSelected(id)} selectedId={selected} />
          )}
        </div>
        <div style={{ flex: 1 }}>
          <MessageDetail messageId={selected} agentName={agentName} agentId={agentId} branch={branch} />
        </div>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
