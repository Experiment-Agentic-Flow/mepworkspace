import { MouseButton, Tool } from "../common";
import { PointerObservableOptions } from "../InputHandler";
export declare abstract class SinglePointerTool implements Tool {
    get mouseButton(): MouseButton;
    set mouseButton(v: MouseButton);
    get touchCount(): number;
    set touchCount(v: number);
    protected observableOptions: PointerObservableOptions;
    abstract enabled: boolean;
    abstract name: string;
}
