import React from 'react'
import { useRaceStore } from '../../store/raceStore'
import { useGameStore } from '../../store/gameStore'

function formatTime(sec) {
  const mins = Math.floor(sec / 60)
  const secs = Math.floor(sec % 60)
  const ms = Math.floor((sec % 1) * 100)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`
}

export function RaceResults() {
  const raceState = useRaceStore((s) => s.raceState)
  const elapsedTime = useRaceStore((s) => s.elapsedTime)
  const totalCheckpoints = useRaceStore((s) => s.totalCheckpoints)
  const maxSpeedReached = useRaceStore((s) => s.maxSpeedReached)
  const speedSum = useRaceStore((s) => s.speedSum)
  const speedSamples = useRaceStore((s) => s.speedSamples)
  const boostTime = useRaceStore((s) => s.boostTime)
  const startRaceMode = useRaceStore((s) => s.startRaceMode)
  const startFreeFlight = useRaceStore((s) => s.startFreeFlight)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  if (raceState !== 'FINISHED') return null

  const avgSpeed = speedSamples > 0 ? Math.round(speedSum / speedSamples) : 0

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
      <div
        className="hud-panel"
        style={{
          padding: '36px 48px',
          borderRadius: '6px',
          minWidth: '380px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '11px', color: '#34d399', letterSpacing: '0.24em', marginBottom: '6px' }}>
          SNOW MOUNTAIN CIRCUIT
        </div>
        <h2
          className="font-display hud-text-glow"
          style={{ fontSize: '28px', letterSpacing: '0.16em', marginBottom: '24px' }}
        >
          RACE COMPLETED
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '14px 24px',
            textAlign: 'left',
            marginBottom: '28px',
            fontSize: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>TOTAL TIME</div>
            <div className="font-display" style={{ fontSize: '20px', color: '#22d3ee' }}>
              {formatTime(elapsedTime)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>CHECKPOINTS</div>
            <div className="font-display" style={{ fontSize: '20px', color: '#34d399' }}>
              {totalCheckpoints}/{totalCheckpoints}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>AVG SPEED</div>
            <div className="font-display" style={{ fontSize: '18px' }}>
              {avgSpeed} KTS
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>MAX SPEED</div>
            <div className="font-display" style={{ fontSize: '18px' }}>
              {maxSpeedReached} KTS
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>BOOST USAGE</div>
            <div className="font-display" style={{ fontSize: '18px', color: '#fb923c' }}>
              {boostTime.toFixed(1)}s
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={startRaceMode}
            className="font-display"
            style={{
              padding: '12px 22px',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: '#04101c',
              background: '#22d3ee',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            RESTART RACE
          </button>
          <button
            onClick={() => {
              startFreeFlight()
              returnToMenu()
            }}
            className="font-display"
            style={{
              padding: '12px 22px',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.14em',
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
