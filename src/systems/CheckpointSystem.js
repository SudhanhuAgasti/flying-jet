import * as THREE from 'three'

const _prevToGate = new THREE.Vector3()
const _currToGate = new THREE.Vector3()
const _gateNormal = new THREE.Vector3()
const _crossPoint = new THREE.Vector3()

/**
 * Checks if the aircraft segment [prevPos -> currPos] actually crosses
 * through the circular gate plane centered at `gatePos` facing `lookAtPos`.
 */
export function checkGateCrossing(prevPos, currPos, gatePos, lookAtPos, radius) {
  _gateNormal.subVectors(lookAtPos, gatePos).normalize()

  _prevToGate.subVectors(prevPos, gatePos)
  _currToGate.subVectors(currPos, gatePos)

  const prevDist = _prevToGate.dot(_gateNormal)
  const currDist = _currToGate.dot(_gateNormal)

  // Must cross from one side of the gate plane to the other (or land on it)
  if ((prevDist <= 0 && currDist >= 0) || (prevDist >= 0 && currDist <= 0)) {
    const denom = Math.abs(prevDist) + Math.abs(currDist)
    const t = denom > 0.0001 ? Math.abs(prevDist) / denom : 0.5
    _crossPoint.lerpVectors(prevPos, currPos, t)
    return _crossPoint.distanceTo(gatePos) <= radius
  }

  return false
}
