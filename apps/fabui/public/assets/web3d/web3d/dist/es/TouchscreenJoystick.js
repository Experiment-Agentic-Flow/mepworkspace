import { V as t } from './cf35673f.js';
class e {
  value = new t();
  container;
  joystick;
  touchStartPos = new t();
  active = !1;
  constructor() {
    ((this.container = document.createElement('div')),
      (this.container.style.cssText =
        '\n            position: fixed;\n            right:  50px;\n            bottom: 50px;\n            width: min(20vw, 20vh);\n            height: min(20vw, 20vh);\n            border-radius: min(100vw, 100vh);\n            border: 8px solid rgba(0,0,0,0.3);\n            touch-action: none;\n        '),
      (this.joystick = document.createElement('div')),
      (this.joystick.style.cssText =
        '\n            position: absolute;\n            transform: translate(-50%, 50%);\n            bottom: 50%;\n            left: 50%;\n            width: 40%;\n            height: 40%;\n            border-radius: min(100vw, 100vh);\n            background-color: rgba(0,0,0,0.4);\n        '),
      this.container.append(this.joystick),
      this.container.addEventListener('pointerdown', (t) => {
        ((this.active = !0),
          this.touchStartPos.set(t.clientX, -t.clientY),
          this.container.setPointerCapture(t.pointerId));
      }),
      this.container.addEventListener('pointerup', (t) => {
        ((this.active = !1), this.container.releasePointerCapture(t.pointerId), this.value.set(0, 0), this.updateUI());
      }),
      this.container.addEventListener('pointermove', (t) => {
        this.active &&
          (this.value
            .set(t.clientX, -t.clientY)
            .sub(this.touchStartPos)
            .divideScalar(this.container.clientWidth / window.devicePixelRatio),
          this.value.lengthSq() > 1 && this.value.normalize(),
          this.updateUI());
      }));
  }
  setTargetVector(t) {
    this.value = t;
  }
  static detectTouchscreen() {
    return window.navigator && window.navigator.maxTouchPoints > 0;
  }
  updateUI() {
    ((this.joystick.style.left = 50 * (this.value.x + 1) + '%'),
      (this.joystick.style.bottom = 50 * (this.value.y + 1) + '%'));
  }
}
export { e as TouchscreenJoystick };
//# sourceMappingURL=TouchscreenJoystick.js.map
