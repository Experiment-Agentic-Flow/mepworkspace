import {MouseButton, Tool} from "../common";
import {PointerObservableOptions} from "../InputHandler";

export abstract class SinglePointerTool implements Tool {
    get mouseButton(): MouseButton {
        return this.observableOptions.button;
    }

    set mouseButton(v: MouseButton) {
        this.observableOptions.button = v;
    }

    get touchCount(): number {
        return this.observableOptions.touchCount;
    }

    set touchCount(v: number) {
        this.observableOptions.touchCount = v;
    }

    protected observableOptions: PointerObservableOptions = {button: MouseButton.left, touchCount: 1}

    abstract enabled: boolean;
    abstract name: string;
}
