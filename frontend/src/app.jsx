import React from "react";
import AgentPortal from "./components/AgentPortal";

export default function App() {
  return (
    <div style={{ 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      padding: '20px',
      margin: 0
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '25px 30px',
          borderRadius: '15px',
          marginBottom: '25px',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '10px',
              borderRadius: '12px',
              fontSize: '28px'
            }}>
              💬
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '32px', fontWeight: '700' }}>
                Branch Agent Portal
              </h1>
              <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
                Real-time customer messaging system
              </p>
            </div>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '12px 20px',
            borderRadius: '10px',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            🚀 Live Dashboard
          </div>
        </div>
        <AgentPortal />
      </div>
    </div>
  );
}

