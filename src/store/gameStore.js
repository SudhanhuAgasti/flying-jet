import { create } from 'zustand'

export const useGameStore = create((set) => ({
  gameState: 'menu', // 'menu' | 'playing' | 'paused'
  isMuted: false,

  // Live flight telemetry (updated at ~20Hz for HUD)
  telemetry: {
    speed: 110,
    maxSpeed: 340,
    cruiseMaxSpeed: 220,
    altitude: 420,
    throttle: 0.55,
    boost: 100,
    afterburner: false,
    airbrake: false,
    pitch: 0,
    roll: 0,
    heading: 0,
  },

  startGame: () => set({ gameState: 'playing' }),
  pauseGame: () => set({ gameState: 'paused' }),
  resumeGame: () => set({ gameState: 'playing' }),
  togglePause: () =>
    set((state) => {
      if (state.gameState === 'playing') return { gameState: 'paused' }
      if (state.gameState === 'paused') return { gameState: 'playing' }
      return state
    }),
  returnToMenu: () => set({ gameState: 'menu' }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  updateTelemetry: (data) =>
    set((state) => ({
      telemetry: { ...state.telemetry, ...data },
    })),
}))
