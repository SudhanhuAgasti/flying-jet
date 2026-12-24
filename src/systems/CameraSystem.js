import * as THREE from 'three'

export class CameraSystem {
  constructor() {
    this.currentPos = new THREE.Vector3(0, 426, 22)
    this.currentLookAt = new THREE.Vector3(0, 421, -20)
    this.currentFov = 62

    this._desiredPos = new THREE.Vector3()
    this._desiredLookAt = new THREE.Vector3()
    this._offset = new THREE.Vector3()
    this._lookOffset = new THREE.Vector3()
  }

  reset(jetPosition, jetQuaternion) {
    this._offset.set(0, 1.65, 7.2).applyQuaternion(jetQuaternion)
    this.currentPos.copy(jetPosition).add(this._offset)

    this._lookOffset.set(0, 0.35, -18).applyQuaternion(jetQuaternion)
    this.currentLookAt.copy(jetPosition).add(this._lookOffset)
    this.currentFov = 54
  }

  update(camera, dt, jetPosition, jetQuaternion, speed, maxSpeed, afterburnerActive) {
    const clampedDt = Math.min(dt, 0.05)

    // Speed-based distance & FOV
    const speedRatio = THREE.MathUtils.clamp((speed - 55) / (maxSpeed - 55), 0, 1)
    const targetFov = 54 + speedRatio * 12 + (afterburnerActive ? 4 : 0)
    this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, 1 - Math.exp(-5 * clampedDt))
    if (Math.abs(camera.fov - this.currentFov) > 0.01) {
      camera.fov = this.currentFov
      camera.updateProjectionMatrix()
    }

    // Chase offset behind and slightly above jet
    const zDist = 6.8 + speedRatio * 1.4
    this._offset.set(0, 1.65, zDist).applyQuaternion(jetQuaternion)
    this._desiredPos.copy(jetPosition).add(this._offset)

    // Look ahead of the jet
    this._lookOffset.set(0, 0.35, -18).applyQuaternion(jetQuaternion)
    this._desiredLookAt.copy(jetPosition).add(this._lookOffset)

    // Smooth interpolation (subtle lag)
    const posLerp = 1 - Math.exp(-9.0 * clampedDt)
    const lookLerp = 1 - Math.exp(-12.0 * clampedDt)

    this.currentPos.lerp(this._desiredPos, posLerp)
    this.currentLookAt.lerp(this._desiredLookAt, lookLerp)

    camera.position.copy(this.currentPos)
    camera.position.y = Math.max(camera.position.y, 18)

    // Subtle camera shake during afterburner
    if (afterburnerActive) {
      const shake = 0.14
      camera.position.x += (Math.random() - 0.5) * shake
      camera.position.y += (Math.random() - 0.5) * shake
    }

    camera.lookAt(this.currentLookAt)
  }
}
