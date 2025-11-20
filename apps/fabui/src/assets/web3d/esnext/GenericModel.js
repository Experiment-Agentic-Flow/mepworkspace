import { Model } from "./Model.js";
import { Box3 } from "three";
import { FrustumHelper } from "./Helpers/FrustumHelper.js";
export class GenericModel extends Model {
    _api;
    isSelectable = true;
    selection = [];
    constructor(modelId, _api) {
        super(modelId);
        this._api = _api;
    }
    async pick(caster) {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;
        const intersections = this.intersectModel(caster);
        if (intersections.length === 0)
            return;
        for (const inn of intersections)
            if (inn.distanceToRay === undefined)
                inn.distanceToRay = caster.ray.distanceToPoint(inn.point);
        const inn = intersections.reduce((a, b) => (a.distanceToRay * 5 + a.distance) < (b.distanceToRay * 5 + b.distance) ? a : b);
        return Promise.resolve(inn);
    }
    async pickSnapped(caster, snapTypes) {
        if (!snapTypes.includes(0 /* SnapType.FACE */) || !caster.ray.intersectsBox(this.getModelBoundingBox()))
            return;
        const intersections = this.intersectModel(caster);
        return Promise.resolve(intersections);
    }
    intersectModel(caster) {
        const intersections = caster.intersectObject(this.root, true);
        intersections.forEach(inn => {
            inn.snapType = 0 /* SnapType.FACE */;
            if (inn.face)
                inn.normal = inn.face.normal;
            inn.id = inn.object.id;
            inn.model = this;
            inn.caster = caster;
        });
        return intersections;
    }
    traverse(callback) {
        this.root.traverse(callback);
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
            object: this.root,
            model: this,
            caster: caster
        };
    }
    _setSelection(ids) {
        this._clearSelection();
        // if no ids provided, just make all geometries highlighted
        if (!ids) {
            ids = [];
            this.traverse((o) => {
                if (o.geometry)
                    ids.push(o.id);
            });
        }
        for (const id of ids) {
            const obj = this.root.getObjectById(id);
            obj.userData.id = obj.id;
            this._api.selectionEffectPass.addObject(this.modelId, obj.id, obj);
        }
        this.selection = ids;
        this._api.renderingManager.redraw();
    }
    _clearSelection() {
        for (const id of this.selection)
            this._api.selectionEffectPass.removeObject(this.modelId, id);
        this.selection.length = 0;
        this._api.renderingManager.redraw();
    }
    refreshBoundingBox() {
        this.boundingBox.next(this.boundingBox.value.setFromObject(this.root)
            .applyMatrix4(this.root.matrixWorld.clone().invert())); // boundingBox is world transform invariant
    }
    dispose() {
        this._clearSelection();
    }
}
//# sourceMappingURL=GenericModel.js.map