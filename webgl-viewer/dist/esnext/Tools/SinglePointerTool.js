export class SinglePointerTool {
    constructor() {
        this.observableOptions = { button: 0 /* left */, touchCount: 1 };
    }
    get mouseButton() {
        return this.observableOptions.button;
    }
    set mouseButton(v) {
        this.observableOptions.button = v;
    }
    get touchCount() {
        return this.observableOptions.touchCount;
    }
    set touchCount(v) {
        this.observableOptions.touchCount = v;
    }
}
//# sourceMappingURL=SinglePointerTool.js.map