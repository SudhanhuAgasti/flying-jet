import { create } from 'zustand'

export const useCombatStore = create((set, get) => ({
  combatActive: false,
  matchState: 'IDLE', // 'IDLE' | 'ACTIVE' | 'ELIMINATED' | 'VICTORY'
  matchTime: 0,
  enemiesAlive: 3,
  eliminations: 0,

  // Player combat state
  health: 1000,
  maxHealth: 1000,
  damageCooldown: 0, // 3s invulnerability after taking damage
  timeSinceDamage: 0, // 8s -> regenerate 10 HP/s
  damageFlash: 0,
  spawnProtection: 0,

  // Weapons & countermeasures
  ammo: 300,
  maxAmmo: 300,
  missiles: 6,
  maxMissiles: 6,
  flares: 4,
  maxFlares: 4,
  isFiringGun: false,

  // Targeting & Markers
  lockedTargetId: null,
  lockedTargetName: '',
  lockProgress: 0,
  lockStatusMsg: '',
  targetDistance: 0,
  targetHealth: 0,
  incomingMissile: false,
  incomingMissileData: null,
  combatNotice: '',
  enemyMarkers: [],

  startCombatMatch: () =>
    set({
      combatActive: true,
      matchState: 'ACTIVE',
      matchTime: 0,
      enemiesAlive: 3,
      eliminations: 0,
      health: 1000,
      maxHealth: 1000,
      damageCooldown: 0,
      timeSinceDamage: 0,
      damageFlash: 0,
      spawnProtection: 3,
      ammo: 300,
      missiles: 6,
      flares: 4,
      isFiringGun: false,
      lockedTargetId: null,
      lockedTargetName: '',
      lockProgress: 0,
      lockStatusMsg: '',
      targetDistance: 0,
      targetHealth: 0,
      incomingMissile: false,
      incomingMissileData: null,
      combatNotice: '',
      enemyMarkers: [],
    }),

  stopCombatMatch: () =>
    set({
      combatActive: false,
      matchState: 'IDLE',
      incomingMissile: false,
      incomingMissileData: null,
      enemyMarkers: [],
    }),

  tickCombat: (dt) =>
    set((state) => {
      if (!state.combatActive || state.matchState !== 'ACTIVE') return state
      const next = {
        matchTime: state.matchTime + dt,
        damageCooldown: Math.max(0, state.damageCooldown - dt),
        damageFlash: Math.max(0, state.damageFlash - dt),
        timeSinceDamage: state.timeSinceDamage + dt,
        spawnProtection: Math.max(0, state.spawnProtection - dt),
      }

      // Regenerate 10 HP/s after 8 seconds without damage
      if (next.timeSinceDamage >= 8 && state.health < state.maxHealth && state.health > 0) {
        next.health = Math.min(state.maxHealth, state.health + 10 * dt)
      }

      return next
    }),

  consumeAmmo: () => set((state) => ({ ammo: Math.max(0, state.ammo - 1) })),
  consumeMissile: () => set((state) => ({ missiles: Math.max(0, state.missiles - 1) })),
  consumeFlare: () => set((state) => ({ flares: Math.max(0, state.flares - 1) })),

  setTargeting: (data) => set(data),
  setEnemyMarkers: (enemyMarkers) => set({ enemyMarkers }),
  setIsFiringGun: (isFiringGun) => set({ isFiringGun }),
  setIncomingMissile: (val, data = null) =>
    set({ incomingMissile: val, incomingMissileData: data }),
  setCombatNotice: (combatNotice) => set({ combatNotice }),

  registerKill: () =>
    set((state) => ({
      eliminations: state.eliminations + 1,
    })),

  setEnemiesAlive: (count) => set({ enemiesAlive: count }),

  damagePlayer: (amount) => {
    const state = get()
    if (
      state.matchState !== 'ACTIVE' ||
      state.spawnProtection > 0 ||
      state.damageCooldown > 0
    ) {
      return
    }
    const nextHp = Math.max(0, state.health - amount)
    if (nextHp > 0) {
      set({
        health: nextHp,
        damageCooldown: 3.0,
        timeSinceDamage: 0,
        damageFlash: 0.6,
      })
      return
    }

    set({
      health: 0,
      damageCooldown: 0,
      damageFlash: 1.0,
      matchState: 'ELIMINATED',
      incomingMissile: false,
      incomingMissileData: null,
    })
  },
}))
