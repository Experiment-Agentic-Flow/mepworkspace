import { Pass } from "three/examples/jsm/postprocessing/Pass";

export class ScreenPass extends Pass {
    private _renderToScreen: boolean = true;

    get renderToScreen(): boolean {
        return this._renderToScreen;
    }

    set renderToScreen(value: boolean) {
        // ignore, because EffectComposer changes this value by force
    }

    setRenderToScreen(value: boolean): void {
        this._renderToScreen = value;
    }
}
