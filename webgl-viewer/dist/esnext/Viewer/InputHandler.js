import { getTouchPoint } from "./Helpers/Utils";
import { fromEvent, merge } from "rxjs";
import { delay, filter, map, publish, switchMap, takeUntil, tap } from "rxjs/operators";
import { Vector3 } from "three";
import { Vector2 } from "three";
export class InputHandler {
    constructor(picker, container) {
        this.picker = picker;
        this.container = container;
        this.convertEventToPointerInput = (() => {
            let previousEvent;
            return (event) => {
                const inputEvent = {
                    x: 0,
                    y: 0,
                    originalEvent: event,
                    isTouch: typeof TouchEvent !== "undefined" && event instanceof TouchEvent
                };
                if (typeof TouchEvent !== "undefined" && event instanceof TouchEvent) {
                    const point = getTouchPoint(event);
                    inputEvent.x = point.x;
                    inputEvent.y = point.y;
                    inputEvent.touchCount = event.touches.length;
                }
                else if (typeof MouseEvent !== "undefined" && event instanceof MouseEvent) {
                    inputEvent.x = event.x;
                    inputEvent.y = event.y;
                    inputEvent.mouseButton = event.button;
                    inputEvent.anyMouseButtonDown = event.buttons !== 0;
                }
                previousEvent = event;
                return inputEvent;
            };
        })();
        const eventOptions = {
            passive: false
        };
        this._pointerDownObserver = merge(fromEvent(container, "mousedown", eventOptions), fromEvent(container, "touchstart", eventOptions)).pipe(tap((e) => e.preventDefault()), map((event) => this.convertEventToPointerInput(event)));
        this._moveObserver = merge(fromEvent(window, "mousemove", eventOptions), fromEvent(window, "touchmove", eventOptions)).pipe(map((event) => this.convertEventToPointerInput(event)), publish());
        this._moveObserver.connect();
        this._pointerUpObserver = merge(fromEvent(window, "mouseup", eventOptions), fromEvent(window, "touchend", eventOptions)).pipe(map((event) => this.convertEventToPointerInput(event)));
        this.pointerDown$ = this._pointerDownObserver.pipe(publish());
        this.pointerDown$.connect();
        this.pointerMove$ = this._moveObserver.pipe(publish());
        this.pointerMove$.connect();
        this.pointerUp$ = this._pointerUpObserver.pipe(publish());
        this.pointerUp$.connect();
        this.wheel$ = fromEvent(container, "wheel", eventOptions).pipe(map(e => this.fromWheelToScrollEvent(e)), publish());
        this.wheel$.connect();
        this.gesture$ = merge(fromEvent(container, "gesturestart", eventOptions), fromEvent(container, "gesturechange", eventOptions), fromEvent(container, "gestureend", eventOptions)).pipe(map(e => this.fromGestureToScrollEvent(e)), publish());
        this.gesture$.connect();
        // Use GestureEvent for macOS safari, ignore for iOS (TouchEvent will be used instead)
        this.zoom$ = "TouchEvent" in window ? this.wheel$ : merge(this.wheel$, this.gesture$);
        this.keyDown$ = fromEvent(document, "keydown", eventOptions).pipe(filter(e => !e.repeat), publish());
        this.keyDown$.connect();
        this.keyUp$ = fromEvent(document, "keyup", eventOptions).pipe(filter(e => !e.repeat), publish());
        this.keyUp$.connect();
        this.contextMenu$ = fromEvent(container, "contextmenu", eventOptions);
        this.contextMenu$.subscribe(event => {
            event.preventDefault();
        });
    }
    clampScrollSpeed(speed) {
        // Windows mouse wheel gives discrete abs value 1 (very fast movements 2) - no values in between
        // Windows track pad pinch gives same as mouse wheel
        // Windows track pad scroll gives range 0.05 : 8 (but tends to be around 1)
        // Mac mouse wheel gives range 0.04 : 7
        // Mac track pad pinch gives range 0.01 : 1.1
        // Mac track pad scroll gives 0.01 : 1.6
        // Clamp abs value to normalize different devices mentioned above
        speed = 0 === speed ? 0 : speed > 0 ? Math.max(speed, 0.3) : Math.min(speed, -0.3);
        return Math.min(Math.max(speed, -2), 2);
    }
    fromWheelToScrollEvent(event) {
        event.preventDefault();
        const speed = event.ctrlKey ? event.deltaY / 25 : // Trackpad pinch gesture (Chrome)
            event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY / 100 :
                event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY / 3 :
                    event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? event.deltaY * 80 : 0;
        return {
            speed: this.clampScrollSpeed(speed),
            x: event.x,
            y: event.y,
            originalEvent: event
        };
    }
    // Mac safari trackpad pinch gesture event
    fromGestureToScrollEvent(event) {
        event.preventDefault();
        // Mac safari trackpad pinch gives values 0.05 : 4
        const speed = 1 - event.scale;
        return {
            speed: speed,
            x: event.clientX,
            y: event.clientY,
            originalEvent: event
        };
    }
    set cursor(cursor) {
        this._cursor = this._cursor || "default";
        if (cursor === "") {
            this.container.classList.remove(this._cursor);
            this.container.classList.add("default");
            this._cursor = "default";
        }
        else if (cursor !== this._cursor) {
            this.container.classList.remove(this._cursor);
            this.container.classList.add(cursor);
            this._cursor = cursor;
        }
    }
    get cursor() {
        this._cursor = this._cursor || "default";
        return this._cursor;
    }
    static getInputDistanceVector(inputEvent, previousInputEvent) {
        if (inputEvent.isTouch && inputEvent.originalEvent instanceof TouchEvent &&
            previousInputEvent.isTouch && previousInputEvent.originalEvent instanceof TouchEvent) {
            return InputHandler.getTouchInputDistanceVector(previousInputEvent.originalEvent.touches[0], inputEvent.originalEvent.touches[0], previousInputEvent.originalEvent.touches[1], inputEvent.originalEvent.touches[1]);
        }
        else {
            const oldPoint = new Vector3(previousInputEvent.x, previousInputEvent.y);
            const newPoint = new Vector3(inputEvent.x, inputEvent.y);
            return new Vector3().subVectors(newPoint, oldPoint);
        }
    }
    static getTouchInputDistanceVector(oldFirstPoint, newFirstPoint, oldSecondPoint, newSecondPoint) {
        const zoomConstant = devicePixelRatio;
        const panConstant = devicePixelRatio ** 1.5 / 6;
        const dx0 = (oldFirstPoint.clientX - oldSecondPoint.clientX) * zoomConstant;
        const dy0 = (oldFirstPoint.clientY - oldSecondPoint.clientY) * zoomConstant;
        const dx1 = (newFirstPoint.clientX - newSecondPoint.clientX) * zoomConstant;
        const dy1 = (newFirstPoint.clientY - newSecondPoint.clientY) * zoomConstant;
        const distance0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
        const distance1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
        const deltaX = newSecondPoint.clientX - oldSecondPoint.clientX + newFirstPoint.clientX - oldFirstPoint.clientX;
        const deltaY = newSecondPoint.clientY - oldSecondPoint.clientY + newFirstPoint.clientY - oldFirstPoint.clientY;
        const deltaZ = distance1 - distance0;
        return new Vector3(deltaX * panConstant, deltaY * panConstant, deltaZ);
    }
}
export const isInteractive = (event) => {
    const intersection = event.intersection;
    if (intersection && intersection.object) {
        return intersection.object.userData.interactive;
    }
    else {
        return false;
    }
};
export const allowInput = (button, touchCount) => (e) => allowPointerInput(e, button, touchCount);
export function allowPointerInput(e, button, touchCount) {
    return (e.mouseButton === button && !e.isTouch) || (e.touchCount === touchCount && e.isTouch);
}
export const controlsReleased = (inputs, button, touchCount) => merge(inputs.pointerUp$.pipe(filter(e => e.mouseButton === button || (e.touchCount !== touchCount && e.isTouch))), inputs.pointerMove$.pipe(filter(e => !e.isTouch && !e.anyMouseButtonDown || e.isTouch && e.touchCount !== touchCount)));
export const tapBehavior = (inputHandler, options) => {
    const { button, touchCount } = options;
    return inputHandler.pointerDown$.pipe(filter(allowInput(button, touchCount)), switchMap(down => inputHandler.pointerUp$.pipe(filter(allowInput(button, 0)), takeUntil(inputHandler.pointerMove$.pipe(delay(150))), tap(up => up.intersection = down.intersection))));
};
export const hasIntersection = (e) => !!(e && e.intersection);
export const addIntersection = (picker, models) => async (e) => {
    e.intersection = await picker.pick(new Vector2(e.x, e.y), models);
    return e;
};
export const addIntersectionForNavigation = (picker) => async (e) => {
    e.intersection = await picker.pickForNavigation(new Vector2(e.x, e.y));
    return e;
};
//# sourceMappingURL=InputHandler.js.map