import { BehaviorSubject } from "rxjs";
import { Object3D, Box3 } from "three";
import { IIntersection, SnapType } from "./Picker/IIntersection";
import { Caster } from "./Picker/Caster";
import { Vector3Const } from "./Helpers/Utils";
import { PointerInput } from "./InputHandler";

export interface SelectableModel extends PickableModel {
    readonly isSelectable: true;
    pickFrustum(caster: Caster): Promise<IIntersection>;
    clearSelection(): void;
}

export interface HoverableModel {
    setHovered(event: PointerInput): void;
}

export interface PickableModel {
    pick(caster: Caster): Promise<IIntersection>;
}

export interface SnappedPickableModel extends PickableModel {
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
}

export abstract class Model extends Object3D {
    boundingBox: BehaviorSubject<Box3>;

    constructor(name: string) {
        super();
        super.name = name;
        this.boundingBox = new BehaviorSubject(new Box3());
        this.up.copy(Vector3Const.up);
    }

    getBoundingBox(ids: number[]): Promise<Box3> {
        return Promise.resolve(this.boundingBox.value);
    }

    dispose(): void {};
}
