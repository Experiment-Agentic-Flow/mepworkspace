import { Api } from "../Api.js";
import { Tool } from "./Tool.js";
import { Observable, Subscription } from "rxjs";
import { PointerInput } from "../InputHandler.js";
export declare class ModelTransformTool extends Tool {
    private _api;
    private transformControls;
    tapsObservable: Observable<PointerInput>;
    tapsSubscription: Subscription;
    transformControlsDetachListener: () => void;
    get name(): string;
    constructor(_api: Api);
    setMove(): void;
    setRotate(): void;
    setScale(): void;
    setLocal(): void;
    setWorld(): void;
    get enabled(): boolean;
    set enabled(enabled: boolean);
    private enable;
    private disable;
}
