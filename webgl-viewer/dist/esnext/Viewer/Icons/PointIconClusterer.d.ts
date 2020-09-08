import * as interfaces from "../../interfaces";
import { CameraSubject } from "../CameraSubject";
import { Vector2, Vector3 } from "three";
import { PointIcon } from "../../interfaces";
export declare class PointIconClusterer {
    private camera;
    private container;
    private _clusters;
    private _clustersCount;
    private positions;
    private tmpPosition;
    private tmpScreenPosition;
    private clusterRadius;
    constructor(camera: CameraSubject, container: HTMLElement);
    get clustersCount(): number;
    addPoint(point: interfaces.PointIcon, parentPosition: Vector3): void;
    private findClosestCluster;
    fillBadgeAttributes(positions: Float32Array, uvs: Float32Array, atlasSize: number): number;
    getCluster(index: number): PointIconCluster;
    reset(positions: Float32Array): void;
}
export declare class PointIconCluster {
    iconsCount: number;
    mainIcon: interfaces.PointIcon;
    iconIds: number[];
    private _screenPosition;
    private positions;
    private readonly index;
    constructor(i: number);
    get screenPosition(): Vector2;
    reset(mainIcon: PointIcon, positions: Float32Array, worldPosition: interfaces.Vector3, screenPosition: Vector3): void;
    add(clusteredIconId: number, worldPosition: interfaces.Vector3, screenPosition: Vector3): void;
    set x(v: number);
    get x(): number;
    set y(v: number);
    get y(): number;
    set z(v: number);
    get z(): number;
}
