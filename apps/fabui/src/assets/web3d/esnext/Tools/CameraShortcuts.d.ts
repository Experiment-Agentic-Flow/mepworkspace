import { Api } from "../Api.js";
import { PublicCamera } from "../PublicCamera.js";
import { Tool } from "./Tool.js";
export declare class CameraShortcuts extends Tool {
    private api;
    private publicCamera;
    static get Name(): string;
    private doubleTapSubscription;
    private keySubscription;
    constructor(api: Api, publicCamera: PublicCamera);
    get name(): string;
    get enabled(): boolean;
    set enabled(enabled: boolean);
    private _subscribeKeys;
    private animateCamera;
}
