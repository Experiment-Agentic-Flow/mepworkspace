import { Model } from "@technology/webgl-viewer/dist/esnext/Model";
export class ClipPlaneModel extends Model {
    constructor() {
        super(ClipPlaneModel.ModelId);
        this.isSelectable = true;
    }
    static get ModelId() { return "clipPlane"; }
    ;
    areaPick(caster) {
        const clipPlanes = [];
        this.children.forEach(cp => {
            if (caster.frustum.intersectsObject(cp.handle))
                clipPlanes.push(cp);
        });
        if (clipPlanes.length === 0)
            return;
        return Promise.resolve({
            model: this,
            object: clipPlanes[0],
            id: clipPlanes[0].id,
            childrenIds: clipPlanes.map(cp => cp.id)
        });
    }
    clearSelection() {
        this.children.forEach(c => c.deselect());
    }
    setSelection(ids) {
        this.clearSelection();
        ids.forEach(id => this.getObjectById(id).select());
    }
    pick(caster) {
        const handles = this.children.map(cp => cp.handle).filter(h => h.visible);
        const intersection = caster.intersectObjects(handles, false)[0];
        if (intersection) {
            const result = { object: intersection.object.parent, id: intersection.object.parent.id, caster: caster, model: this, pickPriority: 1 };
            return Promise.resolve(Object.assign(intersection, result));
        }
    }
}
//# sourceMappingURL=ClipPlaneModel.js.map