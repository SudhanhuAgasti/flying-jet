import React from 'react'
import { useGameStore } from '../../store/gameStore'

export function PauseMenu() {
  const resumeGame = useGameStore((s) => s.resumeGame)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(4, 9, 18, 0.65)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div
        className="hud-panel"
        style={{
          padding: '36px 48px',
          borderRadius: '6px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          minWidth: '300px',
        }}
      >
        <h2
          className="font-display hud-text-glow"
          style={{ fontSize: '26px', letterSpacing: '0.18em', marginBottom: '8px' }}
        >
          FLIGHT PAUSED
        </h2>

        <button
          onClick={resumeGame}
          className="font-display"
          style={{
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#04101c',
            background: '#22d3ee',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          RESUME FLIGHT
        </button>

        <button
          onClick={returnToMenu}
          className="font-display"
          style={{
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#e2e8f0',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(34,211,238,0.35)',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          RETURN TO MENU
        </button>
      </div>
    </div>
  )
}
