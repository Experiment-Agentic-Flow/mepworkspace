import { Model } from "./Model.js";
import { ClipBox } from "./ClipBox.js";
import { ClipPlane } from "./ClipPlane.js";
export class ClipPlaneModel extends Model {
    _api;
    static get ModelId() { return "clipPlane"; }
    isSelectable = true;
    constructor(_api) {
        super(ClipPlaneModel.ModelId);
        this._api = _api;
    }
    areaPick(caster) {
        const clippingObjects = [];
        this.root.children.forEach(cpObj => {
            if (cpObj instanceof ClipPlane) {
                if (caster.frustum.intersectsObject(cpObj.handle))
                    clippingObjects.push(cpObj);
            }
            else if (cpObj instanceof ClipBox) {
                if (caster.frustum.intersectsObject(cpObj.boxMesh)) {
                    clippingObjects.push(cpObj);
                }
            }
        });
        if (clippingObjects.length === 0)
            return;
        return Promise.resolve({
            model: this,
            object: clippingObjects[0],
            id: clippingObjects[0].id,
            childrenIds: clippingObjects.map(cpObj => cpObj.id),
            caster: caster
        });
    }
    async pick(caster) {
        // handles have priority over box
        for (const cp of this.root.children) {
            if (!cp.controlsVisible)
                continue;
            const intersection = caster.intersectObject(cp.handle)[0];
            if (intersection) {
                const result = { object: cp, id: cp.id, caster: caster, model: this, pickPriority: 1 };
                return Promise.resolve(Object.assign(intersection, result));
            }
        }
        for (const cp of this.root.children) {
            if (cp instanceof ClipBox) {
                if (!cp.selected) {
                    const intersection = caster.intersectObject(cp.handle)[0];
                    if (intersection) {
                        const result = { object: cp, id: cp.id, caster: caster, model: this, pickPriority: 1 };
                        return Promise.resolve(Object.assign(intersection, result));
                    }
                    return;
                }
                const intersections = [];
                const handles = cp.getPickableHandles();
                intersections.push(...caster.intersectObjects(handles));
                if (intersections.length > 0) {
                    const intersection = intersections[0];
                    const result = { object: intersection.object, id: cp.id, caster: caster, model: this, pickPriority: 1 };
                    return Promise.resolve(Object.assign(intersection, result));
                }
            }
        }
    }
    _clearSelection() {
        this.root.children.forEach(obj => {
            if (obj instanceof ClipPlane)
                obj.deselect();
            if (obj instanceof ClipBox) {
                const tool = this._api.toolManager.tools.clipBox;
                tool.stopEditing();
                obj.deselect();
            }
        });
    }
    _setSelection(ids) {
        this._clearSelection();
        ids.forEach(id => {
            const obj = this.root.getObjectById(id);
            if (obj instanceof ClipPlane)
                this.root.getObjectById(id).select();
            if (obj instanceof ClipBox) {
                obj.select();
                const tool = this._api.toolManager.tools.clipBox;
                tool.startEditing();
            }
        });
    }
    updateBoundingBox() {
        for (const c of this.root.children) {
            if (c instanceof ClipBox) {
                this.boundingBox.value.copy(c.getWorldBoundingBox());
                this.boundingBox.next(this.boundingBox.value);
                break;
            }
        }
    }
}
//# sourceMappingURL=ClipPlaneModel.js.map