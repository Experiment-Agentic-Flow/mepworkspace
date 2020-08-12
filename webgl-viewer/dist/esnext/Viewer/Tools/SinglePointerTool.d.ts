import { MouseButton, ToolName, Tool } from "../../interfaces";
export declare abstract class SinglePointerTool implements Tool {
    mouseButton: MouseButton;
    touchCount: number;
    abstract enabled: boolean;
    abstract name: ToolName;
}
