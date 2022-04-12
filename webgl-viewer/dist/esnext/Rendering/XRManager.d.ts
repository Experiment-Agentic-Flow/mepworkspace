import { Camera, Object3D } from "three";
import { Api } from "../Api";
import { WVCamera } from "./WVCamera";
export declare class XRManager {
    private api;
    private session;
    private origOrderIndependentTransparency;
    private mode;
    cameraRig: Object3D;
    constructor(api: Api);
    static isVRAvailable(): Promise<boolean>;
    static isARAvailable(): Promise<boolean>;
    private static isXRAvailable;
    /** @deprecated use isVRAvailable() and isARAvailable */
    isAvailable(): Promise<boolean>;
    private startXR;
    startVR(): Promise<void>;
    startAR(): Promise<void>;
    end(): void;
    get isStarted(): boolean;
    get isStartedVR(): boolean;
    get isStartedAR(): boolean;
    /** @deprecated use isStarted() */
    get enabled(): boolean;
    /** @deprecated use startVR(), startAR(), end(), enable navigation tools separately */
    set enabled(value: boolean);
    private onEnd;
    private _createCameraRig;
    private _removeCameraRig;
    private _update;
    toVRCamera(camera: WVCamera): Camera;
}
