import * as THREE from 'three'

export class EnemyAircraftAI {
  constructor(id, name, spawnPos, initialQuat) {
    this.id = id
    this.name = name
    this.position = spawnPos.clone()
    this.quaternion = initialQuat ? initialQuat.clone() : new THREE.Quaternion()
    this.speed = 125
    this.health = 100
    this.alive = true
    this.state = 'APPROACH' // APPROACH | ATTACK | EVADE | REPOSITION
    this.gunCooldown = 1.2 + Math.random() * 1.0
    this.missileCooldown = 6 + Math.random() * 4
    this.flareCooldown = 0
    this.evadeTimer = 0
    this.weavePhase = Math.random() * Math.PI * 2

    this._desiredDir = new THREE.Vector3()
    this._forward = new THREE.Vector3()
    this._right = new THREE.Vector3()
    this._targetQuat = new THREE.Quaternion()
    this._lookMat = new THREE.Matrix4()
    this._up = new THREE.Vector3(0, 1, 0)
  }

  update(dt, playerPos, playerForward, playerAlive, incomingMissileOnMe, onFireGun, onFireMissile, onFlare) {
    if (!this.alive) return

    this.gunCooldown = Math.max(0, this.gunCooldown - dt)
    this.missileCooldown = Math.max(0, this.missileCooldown - dt)
    this.flareCooldown = Math.max(0, this.flareCooldown - dt)
    this.weavePhase += dt * 1.4

    const distToPlayer = this.position.distanceTo(playerPos)
    const toEnemy = new THREE.Vector3().subVectors(this.position, playerPos).normalize()
    const inFrontOfPlayer = toEnemy.dot(playerForward) > 0.25

    // Front spawn/reposition point ~560m ahead of the player
    this._right.crossVectors(playerForward, this._up).normalize()
    const frontAnchor = playerPos
      .clone()
      .addScaledVector(playerForward, 560)
      .addScaledVector(this._right, Math.sin(this.weavePhase) * 180)
    frontAnchor.y = Math.max(240, frontAnchor.y + 30)

    // State transitions: true head-on passes from the front
    if (incomingMissileOnMe || this.evadeTimer > 0) {
      this.state = 'EVADE'
      if (incomingMissileOnMe && this.flareCooldown <= 0) {
        this.flareCooldown = 5.5
        onFlare(this.position, this.quaternion)
      }
      if (this.evadeTimer <= 0) this.evadeTimer = 1.6
      this.evadeTimer -= dt
    } else if (!inFrontOfPlayer || distToPlayer < 160 || distToPlayer > 820) {
      this.state = 'REPOSITION'
    } else if (playerAlive && distToPlayer <= 600) {
      this.state = 'ATTACK'
    } else {
      this.state = 'APPROACH'
    }

    // Speed & desired direction
    this.speed = this.state === 'REPOSITION' ? 230 : 120
    if (this.state === 'REPOSITION') {
      this._desiredDir.subVectors(frontAnchor, this.position).normalize()
    } else if (this.state === 'APPROACH' || this.state === 'ATTACK') {
      // Fly head-on toward the player from the front
      this._desiredDir.subVectors(playerPos, this.position).normalize()
      this._desiredDir.addScaledVector(this._right, Math.sin(this.weavePhase) * 0.28).normalize()
    } else if (this.state === 'EVADE') {
      this._desiredDir
        .subVectors(frontAnchor, this.position)
        .addScaledVector(this._right, Math.cos(this.weavePhase * 2) * 0.9)
        .normalize()
    }

    // Smooth 3D turning
    const targetPos = this.position.clone().add(this._desiredDir)
    this._lookMat.lookAt(this.position, targetPos, this._up)
    this._targetQuat.setFromRotationMatrix(this._lookMat)
    this.quaternion.slerp(this._targetQuat, 1 - Math.exp(-3.0 * dt))

    // Move forward
    this._forward.set(0, 0, -1).applyQuaternion(this.quaternion)
    this.position.addScaledVector(this._forward, this.speed * dt)

    // Keep within safe playable altitude & arena bounds
    this.position.y = THREE.MathUtils.clamp(this.position.y, 220, 1100)
    const distFromOrigin = Math.hypot(this.position.x, this.position.z)
    if (distFromOrigin > 3200) {
      this.position.x *= 3200 / distFromOrigin
      this.position.z *= 3200 / distFromOrigin
    }

    // Fire ONLY when in front of the player
    if (this.state === 'ATTACK' && playerAlive && inFrontOfPlayer) {
      const toPlayer = new THREE.Vector3().subVectors(playerPos, this.position).normalize()
      const alignment = this._forward.dot(toPlayer)
      if (alignment > 0.85 && this.gunCooldown <= 0 && distToPlayer < 520) {
        this.gunCooldown = 0.35
        onFireGun(this.position, this._forward, this.id)
      }
      if (alignment > 0.92 && this.missileCooldown <= 0 && distToPlayer < 650) {
        this.missileCooldown = 10 + Math.random() * 4
        onFireMissile(this.position, this._forward, 'player', this.id)
      }
    }
  }
}
