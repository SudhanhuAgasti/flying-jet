import React from 'react'

export function ControlsGuide() {
  const items = [
    ['W / S', 'THROTTLE'],
    ['A / D', 'BANK'],
    ['↑ / ↓', 'PITCH'],
    ['← / →', 'YAW'],
    ['SHIFT', 'AFTERBURNER'],
    ['SPACE', 'AIR BRAKE'],
    ['ESC', 'PAUSE'],
  ]

  return (
    <div
      className="hud-panel"
      style={{
        padding: '10px 14px',
        borderRadius: '4px',
        fontSize: '11px',
        letterSpacing: '0.08em',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        minWidth: '165px',
      }}
    >
      <div
        style={{
          color: '#22d3ee',
          fontWeight: 700,
          fontSize: '10px',
          letterSpacing: '0.16em',
          marginBottom: '2px',
          borderBottom: '1px solid rgba(34,211,238,0.25)',
          paddingBottom: '3px',
        }}
      >
        FLIGHT CONTROLS
      </div>
      {items.map(([key, label]) => (
        <div
          key={key}
          style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}
        >
          <span style={{ color: '#22d3ee', fontWeight: 700 }}>{key}</span>
          <span style={{ color: '#cbd5e1' }}>{label}</span>
        </div>
      ))}
    </div>
  )
}
