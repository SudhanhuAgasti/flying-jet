export class InputManager {
  constructor(onEscape) {
    this.keys = new Set()
    this.mouseButtons = new Set()
    this.onEscape = onEscape

    this.handleKeyDown = this.handleKeyDown.bind(this)
    this.handleKeyUp = this.handleKeyUp.bind(this)
    this.handleMouseDown = this.handleMouseDown.bind(this)
    this.handleMouseUp = this.handleMouseUp.bind(this)
    this.handleContextMenu = this.handleContextMenu.bind(this)
    this.handleBlur = this.handleBlur.bind(this)

    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('mousedown', this.handleMouseDown)
    window.addEventListener('mouseup', this.handleMouseUp)
    window.addEventListener('contextmenu', this.handleContextMenu)
    window.addEventListener('blur', this.handleBlur)
  }

  handleKeyDown(e) {
    if (e.code === 'Escape' && !e.repeat) {
      if (this.onEscape) this.onEscape()
      return
    }

    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(e.code)
    ) {
      e.preventDefault()
    }

    this.keys.add(e.code)
  }

  handleKeyUp(e) {
    this.keys.delete(e.code)
  }

  handleMouseDown(e) {
    this.mouseButtons.add(e.button)
  }

  handleMouseUp(e) {
    this.mouseButtons.delete(e.button)
  }

  handleContextMenu(e) {
    e.preventDefault()
  }

  handleBlur() {
    this.keys.clear()
    this.mouseButtons.clear()
  }

  isPressed(code) {
    return this.keys.has(code)
  }

  getControls() {
    return {
      throttleUp: this.isPressed('KeyW'),
      throttleDown: this.isPressed('KeyS'),
      bankLeft: this.isPressed('KeyA'),
      bankRight: this.isPressed('KeyD'),
      pitchUp: this.isPressed('ArrowUp'),
      pitchDown: this.isPressed('ArrowDown'),
      yawLeft: this.isPressed('ArrowLeft'),
      yawRight: this.isPressed('ArrowRight'),
      afterburner: this.isPressed('ShiftLeft') || this.isPressed('ShiftRight'),
      airbrake: this.isPressed('Space'),
      fireGun: this.mouseButtons.has(0) || this.isPressed('Space'),
      acquireTarget: this.mouseButtons.has(2),
      switchTarget: this.isPressed('KeyQ'),
      launchMissile: this.isPressed('KeyF'),
      releaseFlares: this.isPressed('KeyC'),
    }
  }

  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('mousedown', this.handleMouseDown)
    window.removeEventListener('mouseup', this.handleMouseUp)
    window.removeEventListener('contextmenu', this.handleContextMenu)
    window.removeEventListener('blur', this.handleBlur)
  }
}
