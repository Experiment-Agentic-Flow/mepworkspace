import {GeometryObject3D, Model, SelectableModel, SnappedPickableModel} from "./Model";
import {Caster} from "./Picker/Caster";
import {IIntersection} from "./Picker/IIntersection";
import {SnapType} from "./common";
import {Box3, Intersection, Mesh, Object3D} from "three";
import {Api} from "./Api";
import {FrustumHelper} from "./Helpers/FrustumHelper";

export abstract class GenericModel extends Model implements SnappedPickableModel, SelectableModel {
    readonly isSelectable = true;
    protected selection: number[] = [];

    constructor(modelId: string, protected _api: Api) {
        super(modelId);
    }

    async pick(caster: Caster): Promise<IIntersection> {
        if (!caster.frustum.intersectsBox(this.getModelBoundingBox()))
            return;

        const intersections = this.intersectModel(caster);
        if (intersections.length === 0) return;

        for (const inn of intersections)
            inn.distanceToRay = caster.ray.distanceToPoint(inn.point);

        const inn = intersections.reduce((a, b) => a.distanceToRay/a.distance - b.distanceToRay/b.distance < 0 ? a : b) as IIntersection;
        return Promise.resolve(inn);
    }

    async pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]> {
        if (!snapTypes.includes(SnapType.FACE) || !caster.ray.intersectsBox(this.getModelBoundingBox()))
            return;

        const intersections = this.intersectModel(caster);
        return Promise.resolve(intersections);
    }

    private intersectModel(caster: Caster): Array<IIntersection & Intersection> {
        const intersections = caster.intersectObject(this, true) as Array<IIntersection & Intersection>;
        intersections.forEach(inn => {
            inn.snapType = SnapType.FACE;
            if (inn.face)
                inn.normal = inn.face.normal;
            inn.id = inn.object.id;
            inn.model = this;
        });
        return intersections;
    }

    async areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection> {
        if (!FrustumHelper.planesIntersectBox(caster.frustum.planes, this.getModelBoundingBox())) {
            return null;
        }

        const objects: Object3D[] = [];
        this.traverse(o => {
            if ((o as GeometryObject3D).geometry) {
                const bb = new Box3();
                bb.setFromObject(o);
                if (containedOnly) {
                    if (FrustumHelper.planesContainBox(caster.frustum.planes, bb)) {
                        objects.push(o);
                    }
                } else {
                    if (FrustumHelper.planesIntersectBox(caster.frustum.planes, bb)) {
                        objects.push(o);
                    }
                }
            }
        });
        if (objects.length === 0) return;

        return {
            id: objects[0].id,
            childrenIds: objects.map(o => o.id),
            object: this,
            model: this
        }
    }

    setSelection(ids: number[]): void {
        this.clearSelection();

        // if no ids provided, just make all geometries highlighted
        if (!ids) {
            ids = [];
            this.traverse((o: Object3D) => {
                if ((o as Mesh).geometry) ids.push(o.id);
            });
        }

        for (const id of ids) {
            const obj = this.getObjectById(id) as GeometryObject3D;
            obj.userData.id = obj.id;
            this._api.selectionEffectPass.addObject(this.name, obj.id, obj);
        }
        this.selection = ids;
        this._api.renderingManager.redraw();
    }

    clearSelection(): void {
        for (const id of this.selection)
            this._api.selectionEffectPass.removeObject(this.name, id);
        this.selection.length = 0;
        this._api.renderingManager.redraw();
    }

    override dispose(): void {
        this.clearSelection();
    }
}
