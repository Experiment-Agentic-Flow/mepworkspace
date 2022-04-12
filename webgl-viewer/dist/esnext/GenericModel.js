import { Model } from "./Model";
import { Box3 } from "three";
import { FrustumHelper } from "./Helpers/FrustumHelper";
export class GenericModel extends Model {
    constructor(modelId, _api) {
        super(modelId);
        this._api = _api;
        this.isSelectable = true;
        this.selection = [];
    }
    async pick(caster) {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;
        const intersections = this.intersectModel(caster);
        if (intersections.length === 0)
            return;
        for (const inn of intersections)
            inn.distanceToRay = caster.ray.distanceToPoint(inn.point);
        const inn = intersections.reduce((a, b) => a.distanceToRay / a.distance - b.distanceToRay / b.distance < 0 ? a : b);
        return Promise.resolve(inn);
    }
    async pickSnapped(caster, snapTypes) {
        if (!snapTypes.includes(0 /* FACE */) || !caster.ray.intersectsBox(this.getModelBoundingBox()))
            return;
        const intersections = this.intersectModel(caster);
        return Promise.resolve(intersections);
    }
    intersectModel(caster) {
        const intersections = caster.intersectObject(this, true);
        intersections.forEach(inn => {
            inn.snapType = 0 /* FACE */;
            if (inn.face)
                inn.normal = inn.face.normal;
            inn.id = inn.object.id;
            inn.model = this;
        });
        return intersections;
    }
    async areaPick(caster, containedOnly) {
        if (!FrustumHelper.planesIntersectBox(caster.frustum.planes, this.getModelBoundingBox())) {
            return null;
        }
        const objects = [];
        this.traverse(o => {
            if (o.geometry) {
                const bb = new Box3();
                bb.setFromObject(o);
                if (containedOnly) {
                    if (FrustumHelper.planesContainBox(caster.frustum.planes, bb)) {
                        objects.push(o);
                    }
                }
                else {
                    if (FrustumHelper.planesIntersectBox(caster.frustum.planes, bb)) {
                        objects.push(o);
                    }
                }
            }
        });
        if (objects.length === 0)
            return;
        return {
            id: objects[0].id,
            childrenIds: objects.map(o => o.id),
            object: this,
            model: this
        };
    }
    setSelection(ids) {
        this.clearSelection();
        // if no ids provided, just make all geometries highlighted
        if (!ids) {
            ids = [];
            this.traverse((o) => {
                if (o.geometry)
                    ids.push(o.id);
            });
        }
        for (const id of ids) {
            const obj = this.getObjectById(id);
            obj.userData.id = obj.id;
            this._api.selectionEffectPass.addObject(this.name, obj.id, obj);
        }
        this.selection = ids;
        this._api.renderingManager.redraw();
    }
    clearSelection() {
        for (const id of this.selection)
            this._api.selectionEffectPass.removeObject(this.name, id);
        this.selection.length = 0;
        this._api.renderingManager.redraw();
    }
    dispose() {
        this.clearSelection();
    }
}
//# sourceMappingURL=GenericModel.js.map