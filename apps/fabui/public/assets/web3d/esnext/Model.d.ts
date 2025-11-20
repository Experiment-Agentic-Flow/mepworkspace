import { BehaviorSubject } from "rxjs";
import { Box3, Matrix4, Mesh, Object3D, Points, Ray, Vector3 } from "three";
import { IIntersection } from "./Picker/IIntersection.js";
import { Caster } from "./Picker/Caster.js";
import { PointerInput } from "./InputHandler.js";
import { Geometry, SnapType } from "./common.js";
import { Collision } from "./Helpers/common-utils.js";
import { MeshLine } from "./CustomObjects/MeshLine.js";
export type GeometryObject3D = Mesh | Points | MeshLine;
export interface SelectableModel extends PickableModel {
    readonly isSelectable: true;
    areaPick(caster: Caster, containedOnly?: boolean): Promise<IIntersection>;
    _setSelection(ids: number[]): void;
    _clearSelection(): void;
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
export interface AlignmentPickableModel {
    pickFollowLine(entityId: number, ray: Ray, originInstanceId?: number): Promise<IIntersection>;
}
export interface ClippableModel {
    set clipping(clipping: boolean);
}
export interface NavigationPickableModel {
    pickNavigation(caster: Caster): IIntersection;
}
export interface CollidableModel {
    readonly isCollidable: true;
    requestCollision: (collisionId: number, position: Vector3, displacement: Vector3, capsuleHeight: number, capsuleWidth: number) => void;
    pollCollision: (output: Collision) => number;
    collideRay: (position: Vector3, direction: Vector3) => Promise<boolean>;
}
export interface GeometryModel {
    getGeometry(ids: number[]): Geometry[][] | Promise<Geometry[][]>;
}
export declare abstract class Model {
    get modelId(): string;
    root: Object3D<import("three").Object3DEventMap>;
    protected boundingBox: BehaviorSubject<Box3>;
    transformCallback: () => void;
    constructor(name: string);
    getModelBoundingBox(): Box3;
    getBoundingBox(ids?: number[]): Promise<Box3>;
    subscribeToBoundingBox(callback: () => void): void;
    subscribeToTransform(callback: () => void): void;
    transform(matrix: Matrix4): void;
    isLoading(): boolean;
    dispose(): void;
}
