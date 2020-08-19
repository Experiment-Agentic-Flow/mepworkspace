import { Box3, Camera, Ray, Vector2, Vector3 } from "three";
import { IIntersection, SnapType } from "./IIntersection";
import { Models } from "../Models";
import { CameraSubject } from "../CameraSubject";
import { Settings } from "../Settings";
import { Model } from "../Model";
export declare class Picker {
    private _camera;
    private _models;
    private _container;
    private settings;
    private _worldBoundingBox;
    pickerBusy: boolean;
    private cache;
    constructor(_camera: CameraSubject, _models: Models, _container: HTMLElement, settings: Settings);
    setWorldBoundingBox(box: Box3): void;
    private createCaster;
    private createFrustumFromScreenPoint;
    private createFrustumFromScreenRect;
    pickForNavigation(screenPosition: Vector2, dontWaitIfBusy?: boolean): Promise<IIntersection>;
    pick(screenPosition: Vector2, models: Model[]): Promise<IIntersection>;
    pickSnapped(screenPosition: Vector2, snapTypes: SnapType[]): Promise<IIntersection>;
    getIntersectionFromScreenRect(screenPointTopLeft: Vector2, screenPointBottomRight: Vector2): Promise<IIntersection[]>;
    private pickAllModels;
    private pickAllModelsSnapped;
    private reduceIntersections;
    private pickOnWorldBoundingBox;
    private createEmptyIntersection;
    getNearestModel(): {
        box: Box3;
        distance: number;
    };
}
export declare function screenPositionToRay(point: {
    x: number;
    y: number;
}, container: HTMLElement, camera: Camera, out?: Ray): Ray;
export declare function screenPositionToRayTracePoint(point: {
    x: number;
    y: number;
}, container: HTMLElement, out?: Vector2): Vector2;
export declare const worldToScreenPoint: (point: Vector3, camera: Camera, canvasWidth: number, canvasHeight: number) => Vector3;
