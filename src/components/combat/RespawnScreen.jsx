import React from 'react'
import { useCombatStore } from '../../store/combatStore'

export function RespawnScreen() {
  const matchState = useCombatStore((s) => s.matchState)
  const respawnTimer = useCombatStore((s) => s.respawnTimer)

  if (matchState !== 'RESPAWNING') return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 6, 6, 0.65)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div className="hud-panel" style={{ padding: '32px 48px', textAlign: 'center', borderColor: 'rgba(239,68,68,0.6)' }}>
        <h2 className="font-display" style={{ fontSize: '28px', color: '#ef4444', letterSpacing: '0.18em', marginBottom: '10px' }}>
          ELIMINATED
        </h2>
        <div style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '8px' }}>
          EXTRA LIFE CONSUMED — RESPAWNING IN
        </div>
        <div className="font-display" style={{ fontSize: '42px', color: '#22d3ee', fontWeight: 900 }}>
          {Math.ceil(respawnTimer)}
        </div>
      </div>
    </div>
  )
}
