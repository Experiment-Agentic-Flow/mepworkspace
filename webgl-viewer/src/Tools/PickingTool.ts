import { SinglePointerTool } from "./SinglePointerTool";
import {InputHandler, PointerInput, addIntersection, DOUBLE_TAP_TIME} from "../InputHandler";
import { Subscription, Observable } from "rxjs";
import { Cursor3D } from "../Picker/Cursor3D";
import {mergeMap} from "rxjs/operators";
import { Vector2 } from "three";
import { EventDispatcher } from "../EventDispatcher";
import { IIntersection } from "../Picker/IIntersection";
import {PickEventDetail, SnappingTool, SnapType} from "../common";

export class PickingTool extends SinglePointerTool implements SnappingTool {
    static get Name(): string { return "picking" };

    private _snapTypes: SnapType[];
    private _tapsSubscription: Subscription;
    private _multiClickSubscription: Subscription;
    private _isCursor3DSubscribed: boolean;

    get name(): string {
        return PickingTool.Name;
    }

    get allowedSnapTypes(): SnapType[] {
        return [SnapType.POINT, SnapType.LINE, SnapType.FACE];
    }

    set snapTypes(snapTypes: SnapType[]) {
        this._snapTypes = snapTypes;
        if (this._isCursor3DSubscribed) {
            this._cursor3D.unsubscribe();
            this._isCursor3DSubscribed = false;
        }
        if (!this._snapTypes || this._snapTypes.length === 0) return;
        this._cursor3D.snapTypes = this._snapTypes;
        this._cursor3D.subscribe();
        this._isCursor3DSubscribed = true;
    }

    get snapTypes(): SnapType[] {
        return this._snapTypes;
    }

    get enabled(): boolean {
        return !!this._tapsSubscription;
    }

    set enabled(enabled: boolean) {
        if (this._tapsSubscription) {
            this._tapsSubscription.unsubscribe();
            this._tapsSubscription = null;
            this._multiClickSubscription.unsubscribe();
            this._multiClickSubscription = null;
        }
        if (this._isCursor3DSubscribed) {
            this._cursor3D.unsubscribe();
            this._isCursor3DSubscribed = false;
        }
        if (!enabled) return;

        let firstTap: PointerInput;
        const firstTapObservable = this._inputs.createTapObservable(undefined).pipe(
            mergeMap(async (e) => {
                firstTap = e;
                e.intersection = (!this._snapTypes || this._snapTypes.length === 0) ?
                    await this._inputs.picker.pick(new Vector2(e.x, e.y), undefined) :
                    this._cursor3D.intersection;
                return e;
            })
        );
        this._tapsSubscription = firstTapObservable.subscribe(event => {
            this._onPickTap(event, undefined);
        });
        const multiClickObservable = this._inputs.createMultiClickObservable(undefined);
        this._multiClickSubscription = multiClickObservable.subscribe(events => {
            this._onPickTap(firstTap, events.length);
        });
    }

    constructor(private _inputs: InputHandler, private _cursor3D: Cursor3D, private _eventDispatcher: EventDispatcher) {
        super();
    }

    private _onPickTap(event: PointerInput, multiClick: number): void {
        const detail: PickEventDetail = {
            screenPosition: new Vector2(event.x, event.y),
            worldPosition: event.intersection ? event.intersection.point : null,
            mouseButton: event.mouseButton,
            touchCount: event.touchCount,
            multiClick: multiClick
        };

        if (event.intersection && event.intersection.model) {
            detail.modelId = event.intersection.model.name;
            detail.id = event.intersection.id;
            detail.childrenIds = event.intersection.childrenIds;
            detail.face = event.intersection.face;
            detail.normal = event.intersection.normal;
        }

        this._eventDispatcher.picked(detail);
    }
}

const addCursor3DIntersection = (intersection: IIntersection) => async (e: PointerInput): Promise<PointerInput> => {
    e.intersection = intersection;
    return e;
};
