import React from 'react';

function Item({ m, onClick, selected }) {
  return (
    <div onClick={() => onClick(m.id)} style={{
      border: selected ? '3px solid #667eea' : '2px solid #e0e0e0',
      padding: 14, 
      marginBottom: 10, 
      borderRadius: 12, 
      cursor: 'pointer',
      background: selected 
        ? 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)' 
        : (m.urgentFlag ? 'linear-gradient(135deg, #fff5f5 0%, #ffe8e8 100%)' : '#ffffff'),
      transition: 'all 0.3s ease',
      boxShadow: selected 
        ? '0 6px 20px rgba(102,126,234,0.3)' 
        : '0 2px 8px rgba(0,0,0,0.08)',
      transform: selected ? 'translateY(-2px)' : 'translateY(0)',
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => {
      if (!selected) {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }
    }}
    onMouseLeave={(e) => {
      if (!selected) {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
      }
    }}>
      {m.urgentFlag && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '4px',
          height: '100%',
          background: 'linear-gradient(180deg, #ff6b6b 0%, #ee5a6f 100%)',
          borderRadius: '12px 0 0 12px'
        }} />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong style={{ fontSize: 15, color: '#2c3e50', fontWeight: '600' }}>
          {m.customerName || m.customerEmail || 'Unknown'}
        </strong>
        <small style={{ 
          color: '#95a5a6', 
          fontSize: 11,
          background: '#f8f9fa',
          padding: '3px 8px',
          borderRadius: '6px'
        }}>
          {new Date(m.receivedAt).toLocaleTimeString()}
        </small>
      </div>
      <div style={{ 
        marginTop: 8, 
        fontSize: 13, 
        color: '#555', 
        maxHeight: 42, 
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        lineHeight: '1.5'
      }}>
        {m.body}
      </div>
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11 }}>
        <span style={{ 
          padding: '5px 10px', 
          borderRadius: 8, 
          background: m.urgentFlag 
            ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)' 
            : 'linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%)',
          color: m.urgentFlag ? '#fff' : '#666',
          fontWeight: '600',
          fontSize: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 4
        }}>
          {m.urgentFlag ? '🔥' : '📊'} {m.urgentScore}/10
        </span>
        <span style={{ 
          padding: '5px 10px', 
          borderRadius: 8, 
          background: m.responded 
            ? 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)' 
            : 'linear-gradient(135deg, #ffd43b 0%, #fab005 100%)',
          color: '#fff',
          fontWeight: '600',
          fontSize: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 4
        }}>
          {m.responded ? '✅ Done' : '⏳ New'}
        </span>
      </div>
    </div>
  );
}

export default function MessageList({ messages, onSelect, selectedId }) {
  const unrespondedCount = messages.filter(m => !m.responded).length;
  const urgentCount = messages.filter(m => m.urgentFlag && !m.responded).length;

  return (
    <div style={{
      background: '#fff',
      borderRadius: '15px',
      padding: '20px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      height: 'calc(100vh - 280px)'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 20,
        paddingBottom: 15,
        borderBottom: '2px solid #f0f0f0'
      }}>
        <h3 style={{ 
          margin: 0, 
          fontSize: 20, 
          fontWeight: '700',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          📨 Messages ({messages.length})
        </h3>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ 
            padding: '6px 12px',
            borderRadius: 8,
            background: 'linear-gradient(135deg, #ffd43b 0%, #fab005 100%)',
            color: '#fff',
            fontSize: 12,
            fontWeight: '600',
            boxShadow: '0 2px 6px rgba(250,176,5,0.3)'
          }}>
            ⏳ {unrespondedCount}
          </span>
          <span style={{ 
            padding: '6px 12px',
            borderRadius: 8,
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
            color: '#fff',
            fontSize: 12,
            fontWeight: '600',
            boxShadow: '0 2px 6px rgba(238,90,111,0.3)'
          }}>
            🔥 {urgentCount}
          </span>
        </div>
      </div>
      
      {messages.length === 0 && (
        <div style={{ 
          padding: 60, 
          textAlign: 'center', 
          color: '#999',
          border: '2px dashed #e0e0e0',
          borderRadius: 12,
          background: '#fafafa'
        }}>
          <div style={{ fontSize: 48, marginBottom: 15 }}>📭</div>
          <div style={{ fontSize: 16, fontWeight: '500' }}>No messages yet</div>
          <div style={{ fontSize: 13, marginTop: 8, color: '#bbb' }}>Messages will appear here when customers contact you</div>
        </div>
      )}
      
      <div style={{ 
        maxHeight: 'calc(100vh - 400px)', 
        overflowY: 'auto',
        paddingRight: 5
      }}
      className="message-scroll">
        {messages.map(m => (
          <Item key={m.id} m={m} onClick={onSelect} selected={selectedId === m.id} />
        ))}
      </div>
      <style>{`
        .message-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .message-scroll::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .message-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 10px;
        }
        .message-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
        }
      `}</style>
    </div>
  );
}
