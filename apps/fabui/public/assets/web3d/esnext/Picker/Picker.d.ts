import { Box3, Camera, Ray, Vector2, Vector3 } from "three";
import { IIntersection } from "./IIntersection.js";
import { Models } from "../Models.js";
import { Caster } from "./Caster.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { Model } from "../Model.js";
import { Settings, SnapType } from "../common.js";
import { SettingsDispatcher } from "../SettingsDispatcher.js";
import { RenderingManager } from "../Rendering/RenderingManager.js";
export declare const NO_PICK_LAYER = 1;
export declare class Picker {
    private _camera;
    private _models;
    private _container;
    private settingsDispatcher;
    private renderingManager;
    private _worldBoundingBox;
    pickerBusy: boolean;
    private cache;
    private facePlane;
    private gpuPicker;
    constructor(_camera: Web3DCamera, _models: Models, _container: HTMLElement, settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager);
    setWorldBoundingBox(box: Box3): void;
    createCaster(screenPosition: Vector2): Caster;
    private createFrustumFromScreenPoint;
    private createFrustumFromScreenRect;
    private normalTowardsCamera;
    pickNearestModelCenter(screenPosition: Vector2): Vector3;
    /**
     * Pick the scene for navigation, when only an intersection point is required.
     */
    pickForNavigation(screenPosition: Vector2): Promise<Vector3 | undefined>;
    pick(screenPosition: Vector2, models: Model[]): Promise<IIntersection>;
    pickSnapped(screenPosition: Vector2, snapTypes: SnapType[]): Promise<IIntersection>;
    getIntersectionFromScreenRect(screenPointTopLeft: Vector2, screenPointBottomRight: Vector2, excludeIntersected?: boolean): Promise<IIntersection[]>;
    pickRay(ray: Ray, models?: Model[]): Promise<IIntersection>;
    private pickAllModels;
    private pickAllModelsSnapped;
    reduceIntersections(intersections: IIntersection[]): IIntersection;
    dispose(): void;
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
