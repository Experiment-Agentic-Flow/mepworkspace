import { Fly } from "./Fly.js";
import { InputHandler } from "../InputHandler.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
export declare class Walk extends Fly {
    static get Name(): string;
    private mouseSubscription;
    get name(): string;
    constructor(inputs: InputHandler, camera: Web3DCamera);
    lock(): Promise<void>;
    private onLockChange;
    set enabled(enabled: boolean);
    protected move(delta: number): void;
}
