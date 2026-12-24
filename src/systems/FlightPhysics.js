import * as THREE from 'three'

export const FLIGHT_CONFIG = {
  minSpeed: 55,
  cruiseMaxSpeed: 220,
  afterburnerMaxSpeed: 340,
  acceleration: 55,
  afterburnerAcceleration: 135,
  deceleration: 35,
  airbrakeDeceleration: 110,
  throttleRate: 0.45,

  // Angular rates (rad/s)
  rollSpeed: 2.3,
  pitchSpeed: 1.45,
  yawSpeed: 0.95,
  bankTurnFactor: 0.85,

  // Stabilization & damping
  angularDamping: 4.5,
  autoLevelRate: 0.85,

  // Boost
  boostDrainRate: 26,
  boostRegenRate: 14,

  // World bounds
  minAltitude: 35,
  maxAltitude: 2200,
  worldRadius: 4200,
}

export class FlightPhysics {
  constructor() {
    this.position = new THREE.Vector3(0, 420, 0)
    this.quaternion = new THREE.Quaternion()
    this.velocity = new THREE.Vector3(0, 0, -110)

    this.speed = 110
    this.throttle = 0.55
    this.boost = 100
    this.afterburnerActive = false
    this.airbrakeActive = false

    // Angular velocities in local space
    this.pitchRate = 0
    this.rollRate = 0
    this.yawRate = 0

    // Reusable temp objects to avoid GC
    this._forward = new THREE.Vector3()
    this._rotQuat = new THREE.Quaternion()
    this._axisX = new THREE.Vector3(1, 0, 0)
    this._axisY = new THREE.Vector3(0, 1, 0)
    this._axisZ = new THREE.Vector3(0, 0, 1)
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ')
  }

  reset() {
    this.position.set(0, 420, 0)
    this.quaternion.identity()
    this.speed = 110
    this.throttle = 0.55
    this.boost = 100
    this.afterburnerActive = false
    this.airbrakeActive = false
    this.pitchRate = 0
    this.rollRate = 0
    this.yawRate = 0
  }

  update(dt, controls) {
    const clampedDt = Math.min(dt, 0.05)

    // 1. Throttle
    if (controls.throttleUp) {
      this.throttle = Math.min(1, this.throttle + FLIGHT_CONFIG.throttleRate * clampedDt)
    }
    if (controls.throttleDown) {
      this.throttle = Math.max(0.1, this.throttle - FLIGHT_CONFIG.throttleRate * clampedDt)
    }

    // 2. Afterburner & Boost
    const wantsAfterburner = controls.afterburner && this.boost > 1
    this.afterburnerActive = wantsAfterburner
    if (this.afterburnerActive) {
      this.boost = Math.max(0, this.boost - FLIGHT_CONFIG.boostDrainRate * clampedDt)
    } else {
      this.boost = Math.min(100, this.boost + FLIGHT_CONFIG.boostRegenRate * clampedDt)
    }

    // 3. Airbrake
    this.airbrakeActive = controls.airbrake

    // 4. Target speed & acceleration
    const targetMax = this.afterburnerActive
      ? FLIGHT_CONFIG.afterburnerMaxSpeed
      : FLIGHT_CONFIG.cruiseMaxSpeed

    const targetSpeed =
      FLIGHT_CONFIG.minSpeed + (targetMax - FLIGHT_CONFIG.minSpeed) * this.throttle

    if (this.airbrakeActive) {
      this.speed = Math.max(
        FLIGHT_CONFIG.minSpeed,
        this.speed - FLIGHT_CONFIG.airbrakeDeceleration * clampedDt
      )
    } else if (this.speed < targetSpeed) {
      const accel = this.afterburnerActive
        ? FLIGHT_CONFIG.afterburnerAcceleration
        : FLIGHT_CONFIG.acceleration
      this.speed = Math.min(targetSpeed, this.speed + accel * clampedDt)
    } else if (this.speed > targetSpeed) {
      this.speed = Math.max(targetSpeed, this.speed - FLIGHT_CONFIG.deceleration * clampedDt)
    }

    // 5. Angular inputs
    const targetRollRate =
      (controls.bankLeft ? 1 : 0) * FLIGHT_CONFIG.rollSpeed -
      (controls.bankRight ? 1 : 0) * FLIGHT_CONFIG.rollSpeed

    const targetPitchRate =
      (controls.pitchUp ? 1 : 0) * FLIGHT_CONFIG.pitchSpeed -
      (controls.pitchDown ? 1 : 0) * FLIGHT_CONFIG.pitchSpeed

    const targetYawRate =
      (controls.yawLeft ? 1 : 0) * FLIGHT_CONFIG.yawSpeed -
      (controls.yawRight ? 1 : 0) * FLIGHT_CONFIG.yawSpeed

    const damp = 1 - Math.exp(-FLIGHT_CONFIG.angularDamping * clampedDt)
    this.rollRate = THREE.MathUtils.lerp(this.rollRate, targetRollRate, damp)
    this.pitchRate = THREE.MathUtils.lerp(this.pitchRate, targetPitchRate, damp)
    this.yawRate = THREE.MathUtils.lerp(this.yawRate, targetYawRate, damp)

    // Apply local rotations
    if (Math.abs(this.pitchRate) > 0.0001) {
      this._rotQuat.setFromAxisAngle(this._axisX, this.pitchRate * clampedDt)
      this.quaternion.multiply(this._rotQuat)
    }
    if (Math.abs(this.rollRate) > 0.0001) {
      this._rotQuat.setFromAxisAngle(this._axisZ, this.rollRate * clampedDt)
      this.quaternion.multiply(this._rotQuat)
    }
    if (Math.abs(this.yawRate) > 0.0001) {
      this._rotQuat.setFromAxisAngle(this._axisY, this.yawRate * clampedDt)
      this.quaternion.multiply(this._rotQuat)
    }

    // Coordinated banking turn (roll induces world-Y yaw)
    this._euler.setFromQuaternion(this.quaternion, 'YXZ')
    const bankAngle = this._euler.z
    const inducedYaw = Math.sin(bankAngle) * FLIGHT_CONFIG.bankTurnFactor * clampedDt
    if (Math.abs(inducedYaw) > 0.00001) {
      this._rotQuat.setFromAxisAngle(this._axisY, inducedYaw)
      this.quaternion.premultiply(this._rotQuat)
    }

    // Auto-level roll gently when no roll input
    if (!controls.bankLeft && !controls.bankRight) {
      this._euler.setFromQuaternion(this.quaternion, 'YXZ')
      this._euler.z = THREE.MathUtils.lerp(
        this._euler.z,
        0,
        1 - Math.exp(-FLIGHT_CONFIG.autoLevelRate * clampedDt)
      )
      this.quaternion.setFromEuler(this._euler)
    }

    this.quaternion.normalize()

    // 6. Forward movement
    this._forward.set(0, 0, -1).applyQuaternion(this.quaternion)
    this.velocity.copy(this._forward).multiplyScalar(this.speed)
    this.position.addScaledVector(this.velocity, clampedDt)

    // 7. Altitude & world boundary soft-clamp
    if (this.position.y < FLIGHT_CONFIG.minAltitude) {
      this.position.y = FLIGHT_CONFIG.minAltitude
      // Gently pitch up if diving into floor
      this._euler.setFromQuaternion(this.quaternion, 'YXZ')
      if (this._euler.x < 0) {
        this._euler.x = THREE.MathUtils.lerp(this._euler.x, 0.05, 0.2)
        this.quaternion.setFromEuler(this._euler)
      }
    } else if (this.position.y > FLIGHT_CONFIG.maxAltitude) {
      this.position.y = FLIGHT_CONFIG.maxAltitude
    }

    const distSq = this.position.x * this.position.x + this.position.z * this.position.z
    const maxR = FLIGHT_CONFIG.worldRadius
    if (distSq > maxR * maxR) {
      const dist = Math.sqrt(distSq)
      this.position.x = (this.position.x / dist) * maxR
      this.position.z = (this.position.z / dist) * maxR
    }
  }

  getTelemetry() {
    this._euler.setFromQuaternion(this.quaternion, 'YXZ')
    const headingRad = -this._euler.y
    const headingDeg = ((THREE.MathUtils.radToDeg(headingRad) % 360) + 360) % 360

    return {
      speed: Math.round(this.speed * 3.2), // Convert to knots-like display
      maxSpeed: Math.round(FLIGHT_CONFIG.afterburnerMaxSpeed * 3.2),
      cruiseMaxSpeed: Math.round(FLIGHT_CONFIG.cruiseMaxSpeed * 3.2),
      altitude: Math.round(this.position.y * 3.28), // Convert to feet-like display
      throttle: this.throttle,
      boost: this.boost,
      afterburner: this.afterburnerActive,
      airbrake: this.airbrakeActive,
      pitch: THREE.MathUtils.radToDeg(this._euler.x),
      roll: THREE.MathUtils.radToDeg(this._euler.z),
      heading: Math.round(headingDeg),
    }
  }
}
