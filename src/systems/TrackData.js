import * as THREE from 'three'

// Snow Mountain Circuit: 12 sequential checkpoints + 2 shortcuts + Start & Finish gates
export const START_POSITION = new THREE.Vector3(0, 420, 0)
export const START_GATE = {
  position: new THREE.Vector3(0, 420, -140),
  lookAt: new THREE.Vector3(0, 420, -520),
}

export const CHECKPOINTS = [
  { id: 1, position: new THREE.Vector3(0, 420, -520) },
  { id: 2, position: new THREE.Vector3(240, 460, -960) },
  { id: 3, position: new THREE.Vector3(680, 520, -1280) },
  { id: 4, position: new THREE.Vector3(1150, 590, -1100) },
  { id: 5, position: new THREE.Vector3(1380, 540, -580) },
  { id: 6, position: new THREE.Vector3(1180, 440, -40) },
  { id: 7, position: new THREE.Vector3(760, 390, 460) },
  { id: 8, position: new THREE.Vector3(220, 450, 820) },
  { id: 9, position: new THREE.Vector3(-420, 560, 860) },
  { id: 10, position: new THREE.Vector3(-940, 620, 480) },
  { id: 11, position: new THREE.Vector3(-880, 530, -120) },
  { id: 12, position: new THREE.Vector3(-460, 460, -180) },
]

export const FINISH_GATE = {
  position: new THREE.Vector3(-120, 430, 40),
  lookAt: new THREE.Vector3(0, 420, -140),
}

export const SHORTCUT_GATES = [
  {
    id: 'shortcut-1',
    position: new THREE.Vector3(860, 640, -820),
    lookAt: new THREE.Vector3(1180, 440, -40),
    label: 'RIDGE SHORTCUT',
  },
  {
    id: 'shortcut-2',
    position: new THREE.Vector3(-640, 660, 220),
    lookAt: new THREE.Vector3(-460, 460, -180),
    label: 'CANYON SHORTCUT',
  },
]

export const CHECKPOINT_RADIUS = 44
export const FINISH_RADIUS = 50
