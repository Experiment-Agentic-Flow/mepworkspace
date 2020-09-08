import { Pass } from "three/examples/jsm/postprocessing/Pass";
export class ScreenPass extends Pass {
    constructor() {
        super(...arguments);
        this._renderToScreen = true;
    }
    get renderToScreen() {
        return this._renderToScreen;
    }
    set renderToScreen(value) {
        // ignore, because EffectComposer changes this value by force
    }
    setRenderToScreen(value) {
        this._renderToScreen = value;
    }
}
//# sourceMappingURL=ScreenPass.js.map