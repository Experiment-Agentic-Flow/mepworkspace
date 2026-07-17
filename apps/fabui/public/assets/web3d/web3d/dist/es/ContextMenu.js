import { h6 as e, h8 as t, gV as i } from './82017e69.js';
import './cf35673f.js';
class s {
  element;
  viewer;
  selectionTool;
  constructor(s, o) {
    ((this.element = s),
      (this.viewer = o),
      (this.selectionTool = this.viewer.tools.get(e)),
      (this.viewer.tools.get(t).enabled = !0),
      this.subscribePicks(),
      this.viewer.addEventListener('navigationstart', () => this.hide()),
      this.viewer.addEventListener('dragstart', () => this.hide()),
      document.addEventListener('keydown', (e) => {
        e.code === i.Key.Escape && this.hide();
      }));
  }
  subscribePicks() {
    this.viewer.addEventListener('pick', (e) => this.onPick(e));
  }
  initContent(e) {
    this.element.textContent = e.modelId + ' : ' + e.id;
  }
  show(e, t) {
    ((t.style.display = 'flex'),
      (t.style.left = e.screenPosition.x - t.clientWidth / 2 + 'px'),
      (t.style.top = e.screenPosition.y - t.clientHeight - 50 + 'px'),
      this.switchSelectionTool(!1));
  }
  isShown() {
    return 'none' !== this.element.style.display;
  }
  hide() {
    this.isShown() && ((this.element.style.display = 'none'), this.switchSelectionTool(!0));
  }
  switchSelectionTool(e) {
    setTimeout(() => (this.selectionTool.enabled = e), 0);
  }
  onPick(e) {
    e.detail.modelId && !this.isShown()
      ? this.selectionTool.enabled && (this.initContent(e.detail), this.show(e.detail, this.element))
      : this.hide();
  }
}
export { s as ContextMenu };
//# sourceMappingURL=ContextMenu.js.map
