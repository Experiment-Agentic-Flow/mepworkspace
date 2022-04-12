import { Model, SelectableModel } from "@technology/webgl-viewer/dist/esnext/Model";
import { Caster } from "@technology/webgl-viewer/dist/esnext/Picker/Caster";
import { IIntersection } from "@technology/webgl-viewer/dist/esnext/Picker/IIntersection";
import { ClipPlane } from "./ClipPlane";

export class ClipPlaneModel extends Model implements SelectableModel {
    static get ModelId(): string { return "clipPlane" };
    readonly isSelectable = true;
    constructor() {
        super(ClipPlaneModel.ModelId);
    }

    areaPick(caster: Caster): Promise<IIntersection> {
        const clipPlanes: ClipPlane[] = [];
        this.children.forEach(cp => {
            if (caster.frustum.intersectsObject((cp as ClipPlane).handle)) clipPlanes.push(cp as ClipPlane);
        });

        if (clipPlanes.length === 0) return;

        return Promise.resolve({
            model: this,
            object: clipPlanes[0],
            id: clipPlanes[0].id,
            childrenIds: clipPlanes.map(cp => cp.id)
        });
    }

    clearSelection(): void {
        this.children.forEach(c => (c as ClipPlane).deselect());
    }

    setSelection(ids: number[]): void {
        this.clearSelection();
        ids.forEach(id => (this.getObjectById(id) as ClipPlane).select());
    }

    pick(caster: Caster): Promise<IIntersection> {
        const handles = this.children.map(cp => (cp as ClipPlane).handle).filter(h => h.visible);
        const intersection = caster.intersectObjects(handles, false)[0];

        if (intersection) {
            const result: IIntersection = { object: intersection.object.parent, id: intersection.object.parent.id, caster: caster, model: this, pickPriority: 1 };
            return Promise.resolve(Object.assign(intersection, result));
        }
    }
}
