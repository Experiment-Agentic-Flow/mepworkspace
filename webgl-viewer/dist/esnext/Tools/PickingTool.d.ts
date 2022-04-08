import { SinglePointerTool } from "./SinglePointerTool";
import { InputHandler } from "../InputHandler";
import { Cursor3D } from "../Picker/Cursor3D";
import { EventDispatcher } from "../EventDispatcher";
import { SnappingTool, SnapType } from "../common";
export declare class PickingTool extends SinglePointerTool implements SnappingTool {
    private _inputs;
    private _cursor3D;
    private _eventDispatcher;
    static get Name(): string;
    private _snapTypes;
    private _tapsSubscription;
    private _multiClickSubscription;
    private _isCursor3DSubscribed;
    get name(): string;
    get allowedSnapTypes(): SnapType[];
    set snapTypes(snapTypes: SnapType[]);
    get snapTypes(): SnapType[];
    get enabled(): boolean;
    set enabled(enabled: boolean);
    constructor(_inputs: InputHandler, _cursor3D: Cursor3D, _eventDispatcher: EventDispatcher);
    private _onPickTap;
}
