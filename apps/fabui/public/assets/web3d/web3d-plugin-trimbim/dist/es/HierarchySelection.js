import { H as e } from './dbe2b255.js';
import { T as t } from './075af71a.js';
import '../../../web3d/dist/es/index.js';
import './92ea56b3.js';
class r {
  viewer;
  selectionTools;
  hierarchyType = e.Group;
  _enabled;
  get enabled() {
    return this._enabled;
  }
  set enabled(e) {
    (this.selectionTools.forEach((t) => (t.onChange = e ? this.onSelectionChange : void 0)), (this._enabled = e));
  }
  constructor(e, t) {
    ((this.viewer = e), (this.selectionTools = t));
  }
  onSelectionChange = (e, r, i) => {
    const s = this.viewer.getModel(e, t);
    return s ? this.selectHierarchy(s, r, i) : Promise.resolve(r);
  };
  async selectHierarchy(e, t, r) {
    let i = await e.getHierarchyParents(t, this.hierarchyType, !0, r);
    if (i.length) {
      const t = await e.getHierarchyRoots(this.hierarchyType);
      i = i.filter((e) => t.includes(e));
    }
    const s = await e.getHierarchyOrphans(t, this.hierarchyType);
    return i.concat(s);
  }
}
export { r as HierarchySelection };
//# sourceMappingURL=HierarchySelection.js.map
