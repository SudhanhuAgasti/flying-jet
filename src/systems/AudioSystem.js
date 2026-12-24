export class AudioSystem {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.engineOsc1 = null
    this.engineOsc2 = null
    this.engineGain = null
    this.afterburnerGain = null
    this.windGain = null
    this.initialized = false
    this.muted = false
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume()
      }
      return
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    this.ctx = new AudioCtx()
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = this.muted ? 0 : 0.35
    this.masterGain.connect(this.ctx.destination)

    // 1. Jet Engine Turbine (dual detuned oscillators + lowpass)
    const engineFilter = this.ctx.createBiquadFilter()
    engineFilter.type = 'lowpass'
    engineFilter.frequency.value = 320

    this.engineGain = this.ctx.createGain()
    this.engineGain.gain.value = 0.25

    this.engineOsc1 = this.ctx.createOscillator()
    this.engineOsc1.type = 'sawtooth'
    this.engineOsc1.frequency.value = 65

    this.engineOsc2 = this.ctx.createOscillator()
    this.engineOsc2.type = 'triangle'
    this.engineOsc2.frequency.value = 130

    this.engineOsc1.connect(engineFilter)
    this.engineOsc2.connect(engineFilter)
    engineFilter.connect(this.engineGain)
    this.engineGain.connect(this.masterGain)

    this.engineOsc1.start()
    this.engineOsc2.start()

    // 2. Noise buffer for Wind & Afterburner
    const bufferSize = this.ctx.sampleRate * 2
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1
    }

    // Wind ambience
    const windNoise = this.ctx.createBufferSource()
    windNoise.buffer = noiseBuffer
    windNoise.loop = true

    const windFilter = this.ctx.createBiquadFilter()
    windFilter.type = 'bandpass'
    windFilter.frequency.value = 450
    windFilter.Q.value = 0.7

    this.windGain = this.ctx.createGain()
    this.windGain.gain.value = 0.08

    windNoise.connect(windFilter)
    windFilter.connect(this.windGain)
    this.windGain.connect(this.masterGain)
    windNoise.start()

    // Afterburner roar
    const abNoise = this.ctx.createBufferSource()
    abNoise.buffer = noiseBuffer
    abNoise.loop = true

    const abFilter = this.ctx.createBiquadFilter()
    abFilter.type = 'lowpass'
    abFilter.frequency.value = 260

    this.afterburnerGain = this.ctx.createGain()
    this.afterburnerGain.gain.value = 0

    abNoise.connect(abFilter)
    abFilter.connect(this.afterburnerGain)
    this.afterburnerGain.connect(this.masterGain)
    abNoise.start()

    this.initialized = true
  }

  update(throttle, speedRatio, afterburnerActive, isPlaying) {
    if (!this.initialized || !this.ctx) return

    const now = this.ctx.currentTime
    const activeFactor = isPlaying ? 1 : 0

    // Engine pitch & volume scale with throttle
    const baseFreq = 58 + throttle * 65 + (afterburnerActive ? 25 : 0)
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.08)
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.02, now, 0.08)
    this.engineGain.gain.setTargetAtTime((0.18 + throttle * 0.25) * activeFactor, now, 0.08)

    // Wind scales with speed
    this.windGain.gain.setTargetAtTime((0.04 + speedRatio * 0.22) * activeFactor, now, 0.1)

    // Afterburner roar
    this.afterburnerGain.gain.setTargetAtTime(
      (afterburnerActive ? 0.55 : 0) * activeFactor,
      now,
      0.06
    )
  }

  setMuted(muted) {
    this.muted = muted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.35, this.ctx.currentTime, 0.05)
    }
  }

  playTone(freq = 660, duration = 0.14, type = 'sine', volume = 0.25) {
    if (!this.initialized || !this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + duration)
  }

  playCountdownBeep(isGo = false) {
    this.playTone(isGo ? 880 : 520, isGo ? 0.35 : 0.16, 'triangle', 0.3)
  }

  playCheckpointChime() {
    this.playTone(740, 0.12, 'sine', 0.25)
    setTimeout(() => this.playTone(987, 0.18, 'sine', 0.25), 90)
  }

  playFinishFanfare() {
    this.playTone(523, 0.15, 'triangle', 0.3)
    setTimeout(() => this.playTone(659, 0.15, 'triangle', 0.3), 120)
    setTimeout(() => this.playTone(784, 0.2, 'triangle', 0.3), 240)
    setTimeout(() => this.playTone(1046, 0.45, 'triangle', 0.35), 360)
  }

  playGunShot() {
    this.playTone(140, 0.055, 'sawtooth', 0.18)
  }

  playMissileLaunch() {
    this.playTone(220, 0.28, 'sawtooth', 0.28)
  }

  playExplosion() {
    this.playTone(65, 0.45, 'sawtooth', 0.4)
  }

  playFlareRelease() {
    this.playTone(920, 0.12, 'sine', 0.2)
  }

  playMissileAlert() {
    this.playTone(1080, 0.09, 'square', 0.16)
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close()
      this.ctx = null
      this.initialized = false
    }
  }
}

export const audioSystem = new AudioSystem()
