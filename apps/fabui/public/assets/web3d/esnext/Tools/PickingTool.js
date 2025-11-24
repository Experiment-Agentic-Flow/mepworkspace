import { SinglePointerTool } from "./SinglePointerTool.js";
import { mergeMap } from "rxjs/operators";
import { Vector2 } from "three";
export class PickingTool extends SinglePointerTool {
    _inputs;
    _cursor3D;
    _eventDispatcher;
    static get Name() { return "picking"; }
    _snapTypes;
    _tapsSubscription;
    _multiClickSubscription;
    _moveSubscription;
    _isCursor3DSubscribed;
    _hover = false;
    // Use simplified GPU-based navigation pick calculation (inexact but fast), instead of CPU-based
    navigation = false;
    // Fire pick events on hover instead of click
    get hover() {
        return this._hover;
    }
    set hover(hover) {
        if (this._hover !== hover && this.enabled) {
            this._hover = hover;
            this.enabled = false;
            this.enabled = true;
        }
        else
            this._hover = hover;
    }
    get name() {
        return PickingTool.Name;
    }
    get allowedSnapTypes() {
        return [2 /* SnapType.POINT */, 1 /* SnapType.LINE */, 0 /* SnapType.FACE */];
    }
    set snapTypes(snapTypes) {
        this._snapTypes = snapTypes;
        if (this._isCursor3DSubscribed) {
            this._cursor3D.unsubscribe();
            this._isCursor3DSubscribed = false;
        }
        if (!this._snapTypes || this._snapTypes.length === 0)
            return;
        this._cursor3D.snapTypes = this._snapTypes;
        this._cursor3D.subscribe();
        this._isCursor3DSubscribed = true;
    }
    get snapTypes() {
        return this._snapTypes;
    }
    get enabled() {
        return !!this._tapsSubscription;
    }
    set enabled(enabled) {
        if (this._tapsSubscription) {
            this._tapsSubscription.unsubscribe();
            this._tapsSubscription = null;
            this._multiClickSubscription.unsubscribe();
            this._multiClickSubscription = null;
        }
        if (this._moveSubscription) {
            this._moveSubscription.unsubscribe();
            this._moveSubscription = null;
        }
        if (this._isCursor3DSubscribed) {
            this._cursor3D.unsubscribe();
            this._isCursor3DSubscribed = false;
        }
        if (!enabled)
            return;
        let firstTap;
        const performPick = async (e) => {
            firstTap = e;
            e.intersection = this.navigation ?
                { point: await this._inputs.picker.pickForNavigation(new Vector2(e.x, e.y)) } :
                (!this._snapTypes || this._snapTypes.length === 0) ?
                    await this._inputs.picker.pick(new Vector2(e.x, e.y), undefined) :
                    this._cursor3D.intersection;
            return e;
        };
        if (this.hover) {
            this._moveSubscription = this._inputs.pointerMove$.pipe(mergeMap(performPick))
                .subscribe(event => {
                this.dispatchEvent(event, undefined, true);
            });
        }
        const firstTapObservable = this._inputs.createTapObservable(undefined).pipe(mergeMap(performPick));
        this._tapsSubscription = firstTapObservable.subscribe(event => {
            this.dispatchEvent(event, undefined);
        });
        const multiClickObservable = this._inputs.createMultiClickObservable(undefined);
        this._multiClickSubscription = multiClickObservable.subscribe(events => {
            this.dispatchEvent(firstTap, events.length);
        });
    }
    constructor(_inputs, _cursor3D, _eventDispatcher) {
        super();
        this._inputs = _inputs;
        this._cursor3D = _cursor3D;
        this._eventDispatcher = _eventDispatcher;
    }
    dispatchEvent(event, multiClick, hover) {
        const detail = {
            screenPosition: new Vector2(event.x, event.y),
            worldPosition: event.intersection ? event.intersection.point : null,
            mouseButton: event.mouseButton,
            touchCount: event.touchCount,
            multiClick: multiClick,
            hover: hover
        };
        if (event.intersection && event.intersection.model) {
            detail.modelId = event.intersection.model.modelId;
            detail.id = event.intersection.id;
            detail.childrenIds = event.intersection.childrenIds;
            detail.face = event.intersection.face;
            detail.normal = event.intersection.normal;
        }
        this._eventDispatcher.picked(detail);
    }
}
//# sourceMappingURL=PickingTool.js.map