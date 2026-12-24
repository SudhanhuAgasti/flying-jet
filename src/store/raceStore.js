import { create } from 'zustand'

export const useRaceStore = create((set, get) => ({
  mode: 'free', // 'free' | 'race'
  raceState: 'MENU', // 'MENU' | 'READY' | 'COUNTDOWN' | 'RACING' | 'FINISHED'
  countdownValue: 3, // 3, 2, 1, 'GO!'
  currentCheckpoint: 0, // 0..11 (next required), 12 = all collected -> finish gate active
  totalCheckpoints: 12,
  elapsedTime: 0,
  notification: null, // { text, type, id }
  nextGateDistance: 0,
  nextGateBearing: 0,

  // Stats
  maxSpeedReached: 0,
  speedSum: 0,
  speedSamples: 0,
  boostTime: 0,
  shortcutsUsed: [false, false],

  startRaceMode: () =>
    set({
      mode: 'race',
      raceState: 'COUNTDOWN',
      countdownValue: 3,
      currentCheckpoint: 0,
      elapsedTime: 0,
      notification: null,
      maxSpeedReached: 0,
      speedSum: 0,
      speedSamples: 0,
      boostTime: 0,
      shortcutsUsed: [false, false],
    }),

  startFreeFlight: () =>
    set({
      mode: 'free',
      raceState: 'MENU',
      notification: null,
    }),

  setCountdownValue: (val) => set({ countdownValue: val }),

  beginRacing: () =>
    set({
      raceState: 'RACING',
      countdownValue: 'GO!',
      notification: { text: 'GO! RACE STARTED', type: 'go', id: Date.now() },
    }),

  advanceCheckpoint: () => {
    const { currentCheckpoint, totalCheckpoints } = get()
    const next = currentCheckpoint + 1
    if (next < totalCheckpoints) {
      set({
        currentCheckpoint: next,
        notification: {
          text: `CHECKPOINT ${String(next).padStart(2, '0')}/${totalCheckpoints}`,
          type: 'checkpoint',
          id: Date.now(),
        },
      })
    } else {
      set({
        currentCheckpoint: totalCheckpoints,
        notification: {
          text: 'FINAL CHECKPOINT COMPLETE — HEAD TO FINISH!',
          type: 'final',
          id: Date.now(),
        },
      })
    }
  },

  markShortcut: (index) =>
    set((state) => {
      if (state.shortcutsUsed[index]) return state
      const next = [...state.shortcutsUsed]
      next[index] = true
      return {
        shortcutsUsed: next,
        notification: {
          text: `SHORTCUT ${index + 1} ENGAGED!`,
          type: 'shortcut',
          id: Date.now(),
        },
      }
    }),

  finishRace: () =>
    set({
      raceState: 'FINISHED',
      notification: { text: 'RACE COMPLETED!', type: 'finish', id: Date.now() },
    }),

  updateRaceTick: (dt, speedKnots, isAfterburner, nextDist, nextBearing) =>
    set((state) => {
      if (state.raceState !== 'RACING') return state
      return {
        elapsedTime: state.elapsedTime + dt,
        maxSpeedReached: Math.max(state.maxSpeedReached, speedKnots),
        speedSum: state.speedSum + speedKnots,
        speedSamples: state.speedSamples + 1,
        boostTime: state.boostTime + (isAfterburner ? dt : 0),
        nextGateDistance: nextDist,
        nextGateBearing: nextBearing,
      }
    }),

  clearNotification: () => set({ notification: null }),
}))
