import { PointerInput } from "../InputHandler";
import { Api } from "../Api";
import { Vector3 } from "three";
import { IIntersection, SnapType } from "./IIntersection";
export declare class Cursor3D {
    private _api;
    private snapTypes;
    private _moveBehavior;
    private surfaceCursor;
    private pointCursor;
    private edgeCursor;
    private cursor;
    private renderPass;
    private wasSubscribed;
    normal: Vector3;
    intersection: IIntersection;
    position(): Vector3;
    private createCursors;
    private createRenderPass;
    constructor(_api: Api);
    private initNavigationIntegration;
    subscribe(snapTypes?: SnapType[]): void;
    unsubscribe(): void;
    calculateIntersection(event: PointerInput): Promise<PointerInput>;
}
