import { Pass } from "three/examples/jsm/postprocessing/Pass";
export declare class ScreenPass extends Pass {
    private _renderToScreen;
    get renderToScreen(): boolean;
    set renderToScreen(value: boolean);
    setRenderToScreen(value: boolean): void;
}
