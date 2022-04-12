import { Box3, Camera, Ray, Vector2, Vector3 } from "three";
import { IIntersection } from "./IIntersection";
import { Models } from "../Models";
import { WVCamera } from "../Rendering/WVCamera";
import { Model } from "../Model";
import { Settings, SnapType } from "../common";
import { SettingsDispatcher } from "../SettingsDispatcher";
import { RenderingManager } from "../Rendering/RenderingManager";
export declare class Picker {
    private _camera;
    private _models;
    private _container;
    private settingsDispatcher;
    private renderingManager;
    private _worldBoundingBox;
    pickerBusy: boolean;
    private cache;
    private backClipPlane;
    private gpuPicker;
    constructor(_camera: WVCamera, _models: Models, _container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager);
    setWorldBoundingBox(box: Box3): void;
    private createCaster;
    private createFrustumFromScreenPoint;
    private createFrustumFromScreenRect;
    private normalTowardsCamera;
    /**
     * Pick the scene for navigation, when only an intersection point is required.
     */
    pickForNavigation(screenPosition: Vector2): Vector3 | undefined;
    pick(screenPosition: Vector2, models: Model[]): Promise<IIntersection>;
    pickSnapped(screenPosition: Vector2, snapTypes: SnapType[]): Promise<IIntersection>;
    getIntersectionFromScreenRect(screenPointTopLeft: Vector2, screenPointBottomRight: Vector2, excludeIntersected?: boolean): Promise<IIntersection[]>;
    private pickAllModels;
    private pickAllModelsSnapped;
    private reduceIntersections;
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
