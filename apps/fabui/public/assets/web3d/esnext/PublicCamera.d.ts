import { Box3, Matrix4, Quaternion, Vector3 } from "three";
import { Web3DCamera } from "./Rendering/Web3DCamera.js";
import { ProjectionType, Settings, ViewPreset } from "./common.js";
import { Models } from "./Models.js";
import { SettingsDispatcher } from "./SettingsDispatcher.js";
export { easeLinear, easeInOutQuad, easeInQuad, easeOutQuad } from "./Animation.js";
export interface Fit {
    models?: Map<string, number[]>;
    box?: Box3;
    viewPreset?: ViewPreset;
    tightness?: number;
}
/** @deprecated use Quaternion instead */
export interface TrimbleRotation {
    pitch: number;
    yaw: number;
}
export declare class PublicCamera {
    #private;
    constructor(camera: Web3DCamera, models: Models, settingsHandler: SettingsDispatcher<Settings>);
    get position(): Vector3;
    set position(p: Vector3);
    get quaternion(): Quaternion;
    set quaternion(q: Quaternion);
    get projectionMatrix(): Matrix4;
    get matrixWorld(): Matrix4;
    get nearMin(): number;
    set nearMin(nearMin: number);
    /**
     * @deprecated, use quaternion instead
     */
    get rotation(): TrimbleRotation;
    /**
     * @deprecated, use quaternion instead
     */
    set rotation(r: TrimbleRotation);
    private rotationToQuaternion;
    get direction(): Vector3;
    get projectionType(): ProjectionType;
    set projectionType(t: ProjectionType);
    setProjectionType(t: ProjectionType): Promise<void>;
    get aspect(): number;
    get fieldOfView(): number;
    set fieldOfView(fov: number);
    /** Orthographic view half size (similar to radius) in meters of wider aspect ratio (might be horizontal or vertical) */
    get orthoSize(): number;
    set orthoSize(orthoSize: number);
    animate(position?: Vector3, quaternion?: Quaternion, rotation?: TrimbleRotation, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    /**
     * Animate camera orbitally around a point by spherical interpolation. The target camera orientation is such that
     * the camera looks at the center point, while also rolled accordingly to retain world orientation.
     * @param position The target position for the camera
     * @param center The center point around which to orbit
     * @param animationTime The time of the animation
     * @param easeFunc The easing function of the animation
     */
    animateOrbit(position: Vector3, center: Vector3, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    animateOrthoSize(orthoSize: number, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    /**
     * Animate camera to fit content into view
     * @param fit modelId if of string type, otherwise Fit interface describing the fit content and camera parameters
     */
    fitToView(fit?: Fit | string): Promise<void>;
}
