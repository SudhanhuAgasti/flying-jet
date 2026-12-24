import React from 'react'
import { useCombatStore } from '../../store/combatStore'
import { useGameStore } from '../../store/gameStore'

export function EliminationScreen() {
  const matchState = useCombatStore((s) => s.matchState)
  const eliminations = useCombatStore((s) => s.eliminations)
  const startCombatMatch = useCombatStore((s) => s.startCombatMatch)
  const stopCombatMatch = useCombatStore((s) => s.stopCombatMatch)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  if (matchState !== 'ELIMINATED' && matchState !== 'VICTORY') return null

  const isVictory = matchState === 'VICTORY'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(4, 9, 18, 0.78)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="hud-panel" style={{ padding: '36px 48px', textAlign: 'center', minWidth: '340px' }}>
        <h2
          className="font-display hud-text-glow"
          style={{
            fontSize: '28px',
            color: isVictory ? '#34d399' : '#ef4444',
            letterSpacing: '0.16em',
            marginBottom: '12px',
          }}
        >
          {isVictory ? 'MISSION COMPLETE!' : 'PLAYER DESTROYED'}
        </h2>
        <div style={{ fontSize: '15px', color: '#cbd5e1', marginBottom: '24px' }}>
          ELIMINATIONS: <strong style={{ color: '#22d3ee' }}>{eliminations}</strong>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={startCombatMatch}
            className="font-display"
            style={{
              padding: '12px 22px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#04101c',
              background: '#22d3ee',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            RESTART MISSION
          </button>
          <button
            onClick={() => {
              stopCombatMatch()
              returnToMenu()
            }}
            className="font-display"
            style={{
              padding: '12px 22px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#e2e8f0',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(34,211,238,0.35)',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  )
}
