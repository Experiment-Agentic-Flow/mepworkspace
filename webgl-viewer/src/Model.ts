import {BehaviorSubject} from "rxjs";
import {Box3, Line, Matrix4, Mesh, Object3D, Points} from "three";
import {IIntersection} from "./Picker/IIntersection";
import {Caster} from "./Picker/Caster";
import {PointerInput} from "./InputHandler";
import {SnapType} from "./common";
import {Vector3Const} from "./Helpers/common-utils";

export type GeometryObject3D = Mesh | Points | Line;

export interface SelectableModel extends PickableModel {
    readonly isSelectable: true;
    areaPick(caster: Caster, containedOnly?: boolean): Promise<IIntersection>;
    setSelection(ids: number[]): void;
    clearSelection(): void;
}

export interface HoverableModel {
    setHoveredFromEvent(event: PointerInput): void;
}

export interface PickableModel {
    pick(caster: Caster): Promise<IIntersection>;
}

export interface SnappedPickableModel extends PickableModel {
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
}

export abstract class Model extends Object3D {
    get modelId(): string {
        return this.name;
    }

    protected boundingBox: BehaviorSubject<Box3>;
    protected transformCallback: () => void;

    constructor(name: string) {
        super();
        super.name = name;
        this.boundingBox = new BehaviorSubject(new Box3());
        this.up.copy(Vector3Const.up);
    }

    getModelBoundingBox(): Box3 {
        return this.boundingBox.value.clone().applyMatrix4(this.matrixWorld);
    }

    async getBoundingBox(ids?: number[]): Promise<Box3> {
        return this.getModelBoundingBox();
    }

    subscribeToBoundingBox(callback: () => void): void {
        this.boundingBox.subscribe(() => callback());
    }

    subscribeToTransform(callback: () => void): void {
        this.transformCallback = callback;
    }

    transform(matrix: Matrix4): void {
        if (!matrix.decompose) matrix = new Matrix4().fromArray(matrix.elements);
        matrix.decompose(this.position, this.quaternion, this.scale);
        this.updateMatrixWorld(true);
        if (this.transformCallback)
            this.transformCallback();
    }

    isLoading(): boolean {
        return false;
    }

    dispose(): void {};
}
