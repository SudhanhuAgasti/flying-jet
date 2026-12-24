import React from 'react'
import { useCombatStore } from '../../store/combatStore'

function formatTime(sec) {
  const mins = Math.floor(sec / 60)
  const secs = Math.floor(sec % 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function CombatHUD() {
  const combatActive = useCombatStore((s) => s.combatActive)
  const matchState = useCombatStore((s) => s.matchState)
  const matchTime = useCombatStore((s) => s.matchTime)
  const enemiesAlive = useCombatStore((s) => s.enemiesAlive)
  const eliminations = useCombatStore((s) => s.eliminations)
  const health = useCombatStore((s) => s.health)
  const maxHealth = useCombatStore((s) => s.maxHealth)
  const damageCooldown = useCombatStore((s) => s.damageCooldown)
  const damageFlash = useCombatStore((s) => s.damageFlash)
  const spawnProtection = useCombatStore((s) => s.spawnProtection)
  const ammo = useCombatStore((s) => s.ammo)
  const missiles = useCombatStore((s) => s.missiles)
  const flares = useCombatStore((s) => s.flares)
  const isFiringGun = useCombatStore((s) => s.isFiringGun)
  const lockedTargetName = useCombatStore((s) => s.lockedTargetName)
  const lockProgress = useCombatStore((s) => s.lockProgress)
  const lockStatusMsg = useCombatStore((s) => s.lockStatusMsg)
  const targetDistance = useCombatStore((s) => s.targetDistance)
  const targetHealth = useCombatStore((s) => s.targetHealth)
  const incomingMissile = useCombatStore((s) => s.incomingMissile)
  const incomingMissileData = useCombatStore((s) => s.incomingMissileData)
  const combatNotice = useCombatStore((s) => s.combatNotice)
  const enemyMarkers = useCombatStore((s) => s.enemyMarkers)

  if (!combatActive || matchState !== 'ACTIVE') return null

  const isLocked = lockProgress >= 0.85
  const healthPct = (health / maxHealth) * 100
  const healthColor =
    healthPct >= 70 ? '#22c55e' : healthPct >= 35 ? '#eab308' : '#ef4444'
  const isCritical = healthPct <= 25

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 12,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px',
        boxShadow:
          damageFlash > 0
            ? `inset 0 0 90px rgba(239, 68, 68, ${Math.min(0.75, damageFlash)})`
            : 'none',
      }}
    >
      {/* Incoming Missile Directional Indicator */}
      {incomingMissile && incomingMissileData && (
        <div
          style={{
            position: 'fixed',
            left: `${incomingMissileData.x}%`,
            top: `${incomingMissileData.y}%`,
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            zIndex: 15,
          }}
        >
          <div
            style={{
              color: '#ef4444',
              fontSize: '22px',
              fontWeight: 900,
              transform: `rotate(${incomingMissileData.angle}deg)`,
              textShadow: '0 0 10px #ef4444',
            }}
          >
            ▲
          </div>
          <div
            style={{
              background: 'rgba(127, 29, 29, 0.85)',
              border: '1px solid #ef4444',
              padding: '2px 6px',
              borderRadius: '3px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#fecaca',
              whiteSpace: 'nowrap',
            }}
          >
            MISSILE ({incomingMissileData.dist}m)
          </div>
        </div>
      )}

      {/* Projected 3D Enemy Markers & Edge-of-Screen Arrows */}
      {enemyMarkers.map((m) => {
        const color = m.isSelected ? (isLocked ? '#ef4444' : '#f59e0b') : '#22d3ee'
        return (
          <div
            key={m.id}
            style={{
              position: 'fixed',
              left: `${m.x}%`,
              top: `${m.y}%`,
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            {m.onScreen ? (
              <div
                style={{
                  width: m.isSelected ? '34px' : '24px',
                  height: m.isSelected ? '34px' : '24px',
                  border: `2px solid ${color}`,
                  boxShadow: m.isSelected ? `0 0 10px ${color}` : 'none',
                  transform: m.isSelected ? 'rotate(45deg)' : 'none',
                }}
              />
            ) : (
              <div
                style={{
                  color,
                  fontSize: '18px',
                  fontWeight: 900,
                  transform: `rotate(${m.angle}deg)`,
                  textShadow: `0 0 8px ${color}`,
                }}
              >
                ▲
              </div>
            )}

            <div
              style={{
                background: 'rgba(6, 14, 24, 0.82)',
                border: `1px solid ${color}`,
                padding: '2px 7px',
                borderRadius: '3px',
                fontSize: '11px',
                fontWeight: 700,
                color,
                whiteSpace: 'nowrap',
              }}
            >
              {m.name} — {m.dist}m | {m.health}%
            </div>

            {m.onScreen && (
              <div style={{ width: '64px', height: '6px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${m.health}%`, height: '100%', background: m.health > 50 ? '#22c55e' : m.health > 25 ? '#eab308' : '#ef4444' }} />
              </div>
            )}
          </div>
        )
      })}

      {/* Top Combat Bar */}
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
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>
            ENEMIES ALIVE
          </div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>
            {enemiesAlive}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>
            ELIMINATIONS
          </div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700, color: '#34d399' }}>
            {eliminations}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#22d3ee', letterSpacing: '0.16em' }}>MATCH</div>
          <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>
            {formatTime(matchTime)}
          </div>
        </div>
      </div>

      {/* Center Warnings & Target Lock */}
      <div style={{ textAlign: 'center', marginTop: '60px' }}>
        {isCritical && (
          <div
            className="hud-panel font-display animate-pulse-glow"
            style={{
              padding: '5px 16px',
              marginBottom: '8px',
              color: '#ef4444',
              borderColor: 'rgba(239, 68, 68, 0.8)',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.18em',
            }}
          >
            CRITICAL DAMAGE
          </div>
        )}

        {incomingMissile && (
          <div
            className="hud-panel font-display animate-pulse-glow"
            style={{
              padding: '6px 18px',
              marginBottom: '8px',
              color: '#ef4444',
              borderColor: 'rgba(239, 68, 68, 0.7)',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.16em',
            }}
          >
            MISSILE INCOMING{incomingMissileData ? ` FROM ${incomingMissileData.attackerName} (${incomingMissileData.dist}m)` : ''} — PRESS [C] FLARES
          </div>
        )}

        {combatNotice && (
          <div
            className="hud-panel font-display"
            style={{
              padding: '5px 14px',
              marginBottom: '8px',
              color: '#fbbf24',
              fontSize: '12px',
              letterSpacing: '0.14em',
            }}
          >
            {combatNotice}
          </div>
        )}

        {lockStatusMsg && (
          <div
            className="hud-panel font-display"
            style={{
              padding: '4px 12px',
              marginBottom: '8px',
              color: '#f87171',
              fontSize: '11px',
              letterSpacing: '0.14em',
            }}
          >
            {lockStatusMsg}
          </div>
        )}

        {spawnProtection > 0 && (
          <div
            className="hud-panel font-display"
            style={{
              padding: '4px 14px',
              marginBottom: '8px',
              color: '#34d399',
              fontSize: '11px',
              letterSpacing: '0.15em',
            }}
          >
            SPAWN PROTECTION ({spawnProtection.toFixed(1)}s)
          </div>
        )}

        {lockedTargetName && (
          <div
            className="hud-panel"
            style={{
              padding: '6px 14px',
              borderRadius: '4px',
              borderColor: isLocked ? 'rgba(239, 68, 68, 0.8)' : 'rgba(34, 211, 238, 0.45)',
              fontSize: '11px',
              letterSpacing: '0.12em',
            }}
          >
            <div style={{ color: isLocked ? '#ef4444' : '#22d3ee', fontWeight: 700 }}>
              {isLocked
                ? `LOCKED: ${lockedTargetName} — PRESS [F] MISSILE`
                : `TARGET: ${lockedTargetName} — HOLD [RMB] TO LOCK | [Q] SWITCH`}
            </div>
            <div style={{ color: '#cbd5e1' }}>
              DIST {targetDistance}M &nbsp;|&nbsp; HP {targetHealth}% &nbsp;|&nbsp; LOCK {Math.round(lockProgress * 100)}%
            </div>
          </div>
        )}
      </div>

      {/* Bottom Weapons & Health */}
      <div
        className="hud-panel"
        style={{
          display: 'flex',
          gap: '22px',
          padding: '10px 22px',
          borderRadius: '4px',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: healthColor, fontWeight: 700, letterSpacing: '0.1em' }}>
            PLAYER HEALTH: {Math.round(health)}/{maxHealth}
            {damageCooldown > 0 ? ' (SHIELD)' : ''}
          </div>
          <div style={{ width: '170px', height: '10px', background: 'rgba(255,255,255,0.12)', marginTop: '4px', borderRadius: '2px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${healthPct}%`,
                height: '100%',
                background: healthColor,
                transition: 'width 0.1s linear',
              }}
            />
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: isFiringGun ? '#fde047' : '#94a3b8' }}>
            {isFiringGun ? 'FIRING' : 'GUN [SPACE / LMB]'}
          </div>
          <div className="font-display" style={{ fontSize: '15px', fontWeight: 700 }}>
            {ammo}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#94a3b8' }}>MSL [F]</div>
          <div className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: '#fb923c' }}>
            {missiles}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#94a3b8' }}>FLARES [C]</div>
          <div className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: '#fde047' }}>
            {flares}
          </div>
        </div>
      </div>
    </div>
  )
}
