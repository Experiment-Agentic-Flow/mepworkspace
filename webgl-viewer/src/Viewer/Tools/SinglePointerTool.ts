import { MouseButton, ToolName, Tool } from "../../interfaces";

export abstract class SinglePointerTool implements Tool {
    public mouseButton: MouseButton;
    public touchCount: number;

    abstract enabled: boolean;
    abstract name: ToolName;
}
