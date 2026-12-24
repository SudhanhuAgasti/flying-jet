import React from 'react'
import { useGameStore } from '../../store/gameStore'
import { useRaceStore } from '../../store/raceStore'
import { useCombatStore } from '../../store/combatStore'
import { audioSystem } from '../../systems/AudioSystem'

export function MainMenu() {
  const startGame = useGameStore((s) => s.startGame)
  const startFreeFlight = useRaceStore((s) => s.startFreeFlight)
  const startRaceMode = useRaceStore((s) => s.startRaceMode)
  const startCombatMatch = useCombatStore((s) => s.startCombatMatch)
  const stopCombatMatch = useCombatStore((s) => s.stopCombatMatch)

  const handleFreeFlight = () => {
    audioSystem.init()
    stopCombatMatch()
    startFreeFlight()
    startGame()
  }

  const handleStartRace = () => {
    audioSystem.init()
    stopCombatMatch()
    startRaceMode()
    startGame()
  }

  const handleStartCombat = () => {
    audioSystem.init()
    startFreeFlight()
    startCombatMatch()
    startGame()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '48px 24px',
        background:
          'radial-gradient(circle at center, rgba(6,14,24,0.25) 0%, rgba(4,9,18,0.78) 100%)',
      }}
    >
      {/* Top Badge */}
      <div
        className="hud-panel"
        style={{
          padding: '6px 18px',
          borderRadius: '4px',
          fontSize: '12px',
          letterSpacing: '0.25em',
          color: '#22d3ee',
          fontWeight: 600,
        }}
      >
        TACTICAL FLIGHT PROTOTYPE // PHASE 1
      </div>

      {/* Center Title & CTA */}
      <div style={{ textAlign: 'center', maxWidth: '640px' }}>
        <h1
          className="font-display hud-text-glow"
          style={{
            fontSize: 'clamp(3rem, 8vw, 5.5rem)',
            fontWeight: 900,
            letterSpacing: '0.16em',
            color: '#ffffff',
            marginBottom: '12px',
            lineHeight: 1,
          }}
        >
          SKY WAR
        </h1>
        <p
          style={{
            fontSize: '18px',
            letterSpacing: '0.18em',
            color: '#94d8f8',
            marginBottom: '40px',
            fontWeight: 500,
          }}
        >
          SUPERSONIC MOUNTAIN COMBAT FLIGHT
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleStartCombat}
            className="font-display"
            style={{
              padding: '16px 32px',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#ffffff',
              background: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              boxShadow: '0 0 28px rgba(239, 68, 68, 0.5)',
            }}
          >
            DOGFIGHT: LAST JET STANDING
          </button>

          <button
            onClick={handleStartRace}
            className="font-display"
            style={{
              padding: '16px 36px',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#04101c',
              background: 'linear-gradient(135deg, #22d3ee 0%, #38bdf8 100%)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              boxShadow: '0 0 28px rgba(34, 211, 238, 0.55)',
            }}
          >
            RACE: SNOW MOUNTAIN
          </button>

          <button
            onClick={handleFreeFlight}
            className="font-display"
            style={{
              padding: '16px 32px',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#e2e8f0',
              background: 'rgba(6, 14, 24, 0.72)',
              border: '1px solid rgba(34, 211, 238, 0.5)',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            FREE FLIGHT
          </button>
        </div>
      </div>

      {/* Controls Summary */}
      <div
        className="hud-panel"
        style={{
          padding: '16px 28px',
          borderRadius: '6px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '10px 24px',
          maxWidth: '780px',
          width: '100%',
          fontSize: '13px',
          letterSpacing: '0.06em',
        }}
      >
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>W / S</span> — THROTTLE UP / DOWN
        </div>
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>A / D</span> — BANK LEFT / RIGHT
        </div>
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>↑ / ↓</span> — PITCH UP / DOWN
        </div>
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>← / →</span> — YAW LEFT / RIGHT
        </div>
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>SHIFT</span> — AFTERBURNER BOOST
        </div>
        <div>
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>SPACE</span> — AIR BRAKE &nbsp;|&nbsp;{' '}
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>ESC</span> — PAUSE
        </div>
      </div>
    </div>
  )
}
