import { Camera } from "three";
import { Api } from "../Api";
import { VRManager as IVRManager } from "../../interfaces";
export declare class VRManager implements IVRManager {
    private api;
    private session;
    private origOrderIndependentTransparency;
    constructor(api: Api);
    static isVRAvailable(): Promise<boolean>;
    isAvailable(): Promise<boolean>;
    set enabled(value: boolean);
    get enabled(): boolean;
    private _update;
    toVRCamera(camera: Camera): Camera;
}
