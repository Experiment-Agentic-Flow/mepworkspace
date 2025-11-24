import { SinglePointerTool } from "./SinglePointerTool.js";
import { InputHandler } from "../InputHandler.js";
import { Cursor3D } from "../Picker/Cursor3D.js";
import { EventDispatcher } from "../EventDispatcher.js";
import { SnappingTool, SnapType } from "../common.js";
export declare class PickingTool extends SinglePointerTool implements SnappingTool {
    private _inputs;
    private _cursor3D;
    private _eventDispatcher;
    static get Name(): string;
    private _snapTypes;
    private _tapsSubscription;
    private _multiClickSubscription;
    private _moveSubscription;
    private _isCursor3DSubscribed;
    private _hover;
    navigation: boolean;
    get hover(): boolean;
    set hover(hover: boolean);
    get name(): string;
    get allowedSnapTypes(): SnapType[];
    set snapTypes(snapTypes: SnapType[]);
    get snapTypes(): SnapType[];
    get enabled(): boolean;
    set enabled(enabled: boolean);
    constructor(_inputs: InputHandler, _cursor3D: Cursor3D, _eventDispatcher: EventDispatcher);
    private dispatchEvent;
}
