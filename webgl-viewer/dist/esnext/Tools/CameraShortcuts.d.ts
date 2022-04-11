import { Tool } from "../common";
import { Api } from "../Api";
import { PublicCamera } from "../PublicCamera";
export declare class CameraShortcuts implements Tool {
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
