import { Box3, Quaternion, Vector3 } from "three";
import { WVCamera } from "./Rendering/WVCamera";
import { ProjectionType, Settings, ViewPreset } from "./common";
import { Models } from "./Models";
import { SettingsDispatcher } from "./SettingsDispatcher";
export { easeLinear, easeInOutQuad, easeInQuad, easeOutQuad } from "./Animation";
export interface Fit {
    models?: Map<string, number[]>;
    box?: Box3;
    viewPreset?: ViewPreset;
    tightness?: number;
}
export interface TrimbleRotation {
    pitch: number;
    yaw: number;
}
export declare class PublicCamera {
    #private;
    constructor(camera: WVCamera, models: Models, settingsHandler: SettingsDispatcher<Settings>);
    get position(): Vector3;
    set position(p: Vector3);
    get quaternion(): Quaternion;
    set quaternion(q: Quaternion);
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
    /**
     * @deprecated use setter
     */
    setProjectionType(t: ProjectionType): void;
    get aspect(): number;
    get fieldOfView(): number;
    set fieldOfView(fov: number);
    get orthoSize(): number;
    set orthoSize(orthoSize: number);
    animate(position?: Vector3, quaternion?: Quaternion, rotation?: TrimbleRotation, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    fitToView(fit?: Fit | string): Promise<void>;
}
