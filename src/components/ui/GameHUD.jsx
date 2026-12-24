import React from 'react'
import { useGameStore } from '../../store/gameStore'
import { audioSystem } from '../../systems/AudioSystem'
import { ControlsGuide } from './ControlsGuide'

export function GameHUD() {
  const telemetry = useGameStore((s) => s.telemetry)
  const isMuted = useGameStore((s) => s.isMuted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const togglePause = useGameStore((s) => s.togglePause)

  const handleMute = () => {
    const next = !isMuted
    audioSystem.setMuted(next)
    toggleMute()
  }

  const throttlePct = Math.round(telemetry.throttle * 100)
  const boostPct = Math.round(telemetry.boost)

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10,
        pointerEvents: 'none',
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Bar: Heading, Engine Status, Audio/Pause */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="hud-panel" style={{ padding: '8px 16px', borderRadius: '4px' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.18em' }}>
            ENGINE STATUS
          </div>
          <div
            className={`font-display ${telemetry.afterburner ? 'animate-pulse-glow' : ''}`}
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: telemetry.afterburner
                ? '#fb923c'
                : telemetry.airbrake
                ? '#f87171'
                : '#22d3ee',
              letterSpacing: '0.12em',
            }}
          >
            {telemetry.afterburner
              ? 'AFTERBURNER ENGAGED'
              : telemetry.airbrake
              ? 'AIRBRAKE ACTIVE'
              : 'NOMINAL'}
          </div>
        </div>

        {/* Heading Indicator */}
        <div
          className="hud-panel"
          style={{ padding: '6px 22px', borderRadius: '4px', textAlign: 'center' }}
        >
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.18em' }}>HDG</div>
          <div className="font-display" style={{ fontSize: '18px', fontWeight: 700 }}>
            {String(telemetry.heading).padStart(3, '0')}°
          </div>
        </div>

        {/* Audio & Pause Controls */}
        <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
          <button
            onClick={handleMute}
            className="hud-panel"
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              color: isMuted ? '#f87171' : '#22d3ee',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            {isMuted ? 'AUDIO OFF' : 'AUDIO ON'}
          </button>
          <button
            onClick={togglePause}
            className="hud-panel"
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              color: '#e2e8f0',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            PAUSE [ESC]
          </button>
        </div>
      </div>

      {/* Center Reticle */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '64px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0.55,
        }}
      >
        <div
          style={{
            width: '36px',
            height: '2px',
            background: '#22d3ee',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '-10px',
              transform: 'translateX(-50%)',
              width: '2px',
              height: '22px',
              background: '#22d3ee',
            }}
          />
        </div>
      </div>

      {/* Bottom Bar: Speed/Throttle, Boost, Altitude, Controls Guide */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        {/* Left: Speed & Throttle */}
        <div
          className="hud-panel"
          style={{
            padding: '14px 18px',
            borderRadius: '4px',
            minWidth: '220px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>
                AIRSPEED
              </div>
              <div className="font-display hud-text-glow" style={{ fontSize: '28px', fontWeight: 700 }}>
                {telemetry.speed}{' '}
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>KTS</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.12em' }}>
                MAX {telemetry.maxSpeed}
              </div>
              <div style={{ fontSize: '12px', color: '#22d3ee', fontWeight: 700 }}>
                THR {throttlePct}%
              </div>
            </div>
          </div>

          {/* Throttle Bar */}
          <div
            style={{
              width: '100%',
              height: '6px',
              background: 'rgba(255,255,255,0.12)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${throttlePct}%`,
                height: '100%',
                background: '#22d3ee',
                transition: 'width 0.08s linear',
              }}
            />
          </div>

          {/* Boost / Afterburner Meter */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '10px',
                letterSpacing: '0.14em',
                marginBottom: '4px',
              }}
            >
              <span style={{ color: telemetry.afterburner ? '#fb923c' : '#22d3ee' }}>
                AFTERBURNER BOOST
              </span>
              <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{boostPct}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '2px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${boostPct}%`,
                  height: '100%',
                  background: telemetry.afterburner
                    ? 'linear-gradient(90deg, #f97316, #facc15)'
                    : '#38bdf8',
                  transition: 'width 0.08s linear',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right: Altitude & Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
          <div
            className="hud-panel"
            style={{ padding: '10px 18px', borderRadius: '4px', textAlign: 'right', minWidth: '165px' }}
          >
            <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>
              ALTITUDE
            </div>
            <div className="font-display hud-text-glow" style={{ fontSize: '26px', fontWeight: 700 }}>
              {telemetry.altitude}{' '}
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>FT</span>
            </div>
          </div>
          <ControlsGuide />
        </div>
      </div>
    </div>
  )
}
