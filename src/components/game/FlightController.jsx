import React, { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { FighterJet } from './FighterJet'
import { FlightPhysics, FLIGHT_CONFIG } from '../../systems/FlightPhysics'
import { InputManager } from '../../systems/InputManager'
import { CameraSystem } from '../../systems/CameraSystem'
import { audioSystem } from '../../systems/AudioSystem'
import { useGameStore } from '../../store/gameStore'
import { useRaceStore } from '../../store/raceStore'
import { useCombatStore } from '../../store/combatStore'
import { CheckpointManager } from '../racing/CheckpointManager'
import { CombatManager } from '../combat/CombatManager'

export function FlightController() {
  const jetRef = useRef()
  const jetPositionRef = useRef()
  const jetQuaternionRef = useRef()
  const afterburnerRef = useRef(false)
  const throttleRef = useRef(0.55)

  const physicsRef = useRef(new FlightPhysics())
  const cameraSystemRef = useRef(new CameraSystem())
  const inputRef = useRef(null)
  const hudTimerRef = useRef(0)

  const { camera } = useThree()
  const gameState = useGameStore((s) => s.gameState)
  const togglePause = useGameStore((s) => s.togglePause)
  const updateTelemetry = useGameStore((s) => s.updateTelemetry)

  const mode = useRaceStore((s) => s.mode)
  const raceState = useRaceStore((s) => s.raceState)
  const setCountdownValue = useRaceStore((s) => s.setCountdownValue)
  const beginRacing = useRaceStore((s) => s.beginRacing)

  // Countdown sequence when entering race mode
  useEffect(() => {
    if (mode !== 'race' || raceState !== 'COUNTDOWN') return

    physicsRef.current.reset()
    cameraSystemRef.current.reset(
      physicsRef.current.position,
      physicsRef.current.quaternion
    )
    setCountdownValue(3)
    audioSystem.playCountdownBeep(false)

    const t1 = setTimeout(() => {
      setCountdownValue(2)
      audioSystem.playCountdownBeep(false)
    }, 1000)
    const t2 = setTimeout(() => {
      setCountdownValue(1)
      audioSystem.playCountdownBeep(false)
    }, 2000)
    const t3 = setTimeout(() => {
      audioSystem.playCountdownBeep(true)
      beginRacing()
    }, 3000)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [mode, raceState, setCountdownValue, beginRacing])

  useEffect(() => {
    inputRef.current = new InputManager(() => {
      const current = useGameStore.getState().gameState
      if (current === 'playing' || current === 'paused') {
        togglePause()
      }
    })
    return () => {
      inputRef.current?.dispose()
    }
  }, [togglePause])

  // Reset physics when entering playing state from menu
  const prevGameState = useRef(gameState)
  useEffect(() => {
    if (prevGameState.current === 'menu' && gameState === 'playing') {
      physicsRef.current.reset()
      cameraSystemRef.current.reset(
        physicsRef.current.position,
        physicsRef.current.quaternion
      )
    }
    prevGameState.current = gameState
  }, [gameState])

  useFrame((state, delta) => {
    const physics = physicsRef.current
    const camSys = cameraSystemRef.current

    if (gameState === 'menu') {
      // Scenic idle flyby for Main Menu background
      const t = state.clock.getElapsedTime() * 0.18
      if (jetRef.current) {
        jetRef.current.position.set(Math.sin(t) * 60, 420 + Math.sin(t * 2) * 8, Math.cos(t) * 60)
        jetRef.current.rotation.set(0.04, t + Math.PI, Math.sin(t) * 0.18)
      }
      camera.position.set(
        Math.sin(t - 0.35) * 82,
        426 + Math.sin(t * 2) * 5,
        Math.cos(t - 0.35) * 82
      )
      camera.lookAt(
        jetRef.current ? jetRef.current.position : [0, 420, 0]
      )
      audioSystem.update(0.2, 0, false, false)
      return
    }

    if (gameState === 'paused') {
      audioSystem.update(0, 0, false, false)
      return
    }

    // Playing state
    if (mode === 'race' && raceState === 'COUNTDOWN') {
      // Hold jet at start gate during 3-2-1 countdown
      if (jetRef.current) {
        jetRef.current.position.copy(physics.position)
        jetRef.current.quaternion.copy(physics.quaternion)
      }
      camSys.update(
        camera,
        delta,
        physics.position,
        physics.quaternion,
        physics.speed,
        FLIGHT_CONFIG.afterburnerMaxSpeed,
        false
      )
      return
    }

    const controls = inputRef.current ? inputRef.current.getControls() : {}
    if (useCombatStore.getState().combatActive) {
      controls.airbrake = false
    }
    physics.update(delta, controls)
    jetPositionRef.current = physics.position
    jetQuaternionRef.current = physics.quaternion

    afterburnerRef.current = physics.afterburnerActive
    throttleRef.current = physics.throttle

    if (jetRef.current) {
      jetRef.current.position.copy(physics.position)
      jetRef.current.quaternion.copy(physics.quaternion)
    }

    camSys.update(
      camera,
      delta,
      physics.position,
      physics.quaternion,
      physics.speed,
      FLIGHT_CONFIG.afterburnerMaxSpeed,
      physics.afterburnerActive
    )

    const speedRatio =
      (physics.speed - FLIGHT_CONFIG.minSpeed) /
      (FLIGHT_CONFIG.afterburnerMaxSpeed - FLIGHT_CONFIG.minSpeed)

    audioSystem.update(physics.throttle, speedRatio, physics.afterburnerActive, true)

    // Throttle HUD store updates to ~20Hz
    hudTimerRef.current += delta
    if (hudTimerRef.current >= 0.05) {
      hudTimerRef.current = 0
      updateTelemetry(physics.getTelemetry())
    }
  })

  return (
    <>
      <FighterJet
        ref={jetRef}
        afterburnerRef={afterburnerRef}
        throttleRef={throttleRef}
      />
      <CheckpointManager jetPositionRef={jetPositionRef} />
      <CombatManager
        jetPositionRef={jetPositionRef}
        jetQuaternionRef={jetQuaternionRef}
        inputRef={inputRef}
      />
    </>
  )
}
