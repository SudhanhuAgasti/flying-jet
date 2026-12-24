import React from 'react'
import { GameCanvas } from './components/game/GameCanvas'
import { MainMenu } from './components/ui/MainMenu'
import { GameHUD } from './components/ui/GameHUD'
import { PauseMenu } from './components/ui/PauseMenu'
import { RaceHUD } from './components/racing/RaceHUD'
import { RaceResults } from './components/racing/RaceResults'
import { CombatHUD } from './components/combat/CombatHUD'
import { RespawnScreen } from './components/combat/RespawnScreen'
import { EliminationScreen } from './components/combat/EliminationScreen'
import { useGameStore } from './store/gameStore'

export function App() {
  const gameState = useGameStore((s) => s.gameState)

  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <GameCanvas />
      {gameState === 'menu' && <MainMenu />}
      {gameState === 'playing' && (
        <>
          <GameHUD />
          <RaceHUD />
          <RaceResults />
          <CombatHUD />
          <RespawnScreen />
          <EliminationScreen />
        </>
      )}
      {gameState === 'paused' && (
        <>
          <GameHUD />
          <RaceHUD />
          <PauseMenu />
        </>
      )}
    </main>
  )
}

export default App
