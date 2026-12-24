import React, { useEffect } from 'react'
import { useRaceStore } from '../../store/raceStore'

function formatTime(sec) {
  const mins = Math.floor(sec / 60)
  const secs = Math.floor(sec % 60)
  const ms = Math.floor((sec % 1) * 100)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`
}

export function RaceHUD() {
  const mode = useRaceStore((s) => s.mode)
  const raceState = useRaceStore((s) => s.raceState)
  const countdownValue = useRaceStore((s) => s.countdownValue)
  const currentCheckpoint = useRaceStore((s) => s.currentCheckpoint)
  const totalCheckpoints = useRaceStore((s) => s.totalCheckpoints)
  const elapsedTime = useRaceStore((s) => s.elapsedTime)
  const nextGateDistance = useRaceStore((s) => s.nextGateDistance)
  const nextGateBearing = useRaceStore((s) => s.nextGateBearing)
  const notification = useRaceStore((s) => s.notification)
  const clearNotification = useRaceStore((s) => s.clearNotification)

  useEffect(() => {
    if (!notification) return
    const timer = setTimeout(() => clearNotification(), 2200)
    return () => clearTimeout(timer)
  }, [notification, clearNotification])

  if (mode !== 'race' || raceState === 'FINISHED') return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 12,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
      }}
    >
      {/* Top Race Bar */}
      <div
        className="hud-panel"
        style={{
          display: 'flex',
          gap: '28px',
          padding: '8px 24px',
          borderRadius: '4px',
          marginTop: '48px',
          alignItems: 'center',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>POS</div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>
            1ST <span style={{ fontSize: '11px', color: '#94a3b8' }}>SOLO</span>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>LAP</div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>
            1/1
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>TIME</div>
          <div className="font-display hud-text-glow" style={{ fontSize: '18px', fontWeight: 700 }}>
            {formatTime(elapsedTime)}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>
            CHECKPOINT
          </div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>
            {currentCheckpoint >= totalCheckpoints
              ? 'FINISH'
              : `${String(currentCheckpoint + 1).padStart(2, '0')}/${totalCheckpoints}`}
          </div>
        </div>
      </div>

      {/* Next Checkpoint Navigation Indicator */}
      {raceState === 'RACING' && (
        <div
          className="hud-panel"
          style={{
            marginTop: '10px',
            padding: '6px 16px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '12px',
            letterSpacing: '0.12em',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              color: '#22d3ee',
              fontSize: '14px',
              transform: `rotate(${nextGateBearing}deg)`,
              transition: 'transform 0.08s linear',
            }}
          >
            ▲
          </span>
          <span style={{ color: '#cbd5e1' }}>
            {currentCheckpoint >= totalCheckpoints ? 'FINISH GATE' : `NEXT CP ${String(currentCheckpoint + 1).padStart(2, '0')}/${totalCheckpoints}`}
          </span>
          <span className="font-display" style={{ color: '#22d3ee', fontWeight: 700 }}>
            {nextGateDistance} M
          </span>
        </div>
      )}

      {/* Center Countdown */}
      {raceState === 'COUNTDOWN' && (
        <div
          className="font-display hud-text-glow"
          style={{
            position: 'absolute',
            top: '34%',
            fontSize: '84px',
            fontWeight: 900,
            color: '#22d3ee',
            letterSpacing: '0.1em',
          }}
        >
          {countdownValue}
        </div>
      )}

      {/* Center Notification Banner */}
      {notification && raceState === 'RACING' && (
        <div
          className="hud-panel font-display"
          style={{
            marginTop: '18px',
            padding: '8px 22px',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.18em',
            color:
              notification.type === 'shortcut'
                ? '#fbbf24'
                : notification.type === 'final'
                ? '#34d399'
                : '#22d3ee',
          }}
        >
          {notification.text}
        </div>
      )}
    </div>
  )
}
