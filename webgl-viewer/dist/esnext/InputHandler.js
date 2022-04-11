var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _InputHandler_cursor, _InputHandler_pointerDownObserver, _InputHandler_moveObserver, _InputHandler_pointerUpObserver;
import { getTouchPoint } from "./Helpers/utils";
import { fromEvent, merge, timer } from "rxjs";
import { buffer, debounceTime, delay, filter, map, mergeMap, publish, switchMap, takeUntil, tap, } from "rxjs/operators";
import { Vector2 } from "three";
const TAP_TIME = 150;
export const DOUBLE_TAP_TIME = 250;
const LONG_TAP_TIME = 1000;
const TAP_DIST = 12;
export class InputHandler {
    constructor(picker, container) {
        this.picker = picker;
        this.container = container;
        _InputHandler_cursor.set(this, void 0);
        _InputHandler_pointerDownObserver.set(this, void 0);
        _InputHandler_moveObserver.set(this, void 0);
        _InputHandler_pointerUpObserver.set(this, void 0);
        const eventOptions = {
            passive: false
        };
        let lastTouchTime;
        const notDuplicate = (e) => {
            // OculusBrowser generates both mouse and touch events, filter duplicates
            const now = performance.now();
            if (typeof TouchEvent !== "undefined" && e instanceof TouchEvent)
                lastTouchTime = now;
            if (typeof MouseEvent !== "undefined" && e instanceof MouseEvent)
                return lastTouchTime === undefined || now - lastTouchTime > 1000;
            return true;
        };
        __classPrivateFieldSet(this, _InputHandler_pointerDownObserver, merge(fromEvent(container, "mousedown", eventOptions), fromEvent(container, "touchstart", eventOptions)).pipe(filter(notDuplicate), tap((e) => {
            if (e.cancelable)
                e.preventDefault();
        }), map((event) => this.convertEventToPointerInput(event))), "f");
        __classPrivateFieldSet(this, _InputHandler_moveObserver, merge(fromEvent(window, "mousemove", eventOptions), // listen on window to allow drag mouse out of canvas
        fromEvent(container, "touchmove", eventOptions)).pipe(filter(notDuplicate), map((event) => this.convertEventToPointerInput(event)), publish()), "f");
        __classPrivateFieldGet(this, _InputHandler_moveObserver, "f").connect();
        __classPrivateFieldSet(this, _InputHandler_pointerUpObserver, merge(fromEvent(container, "mouseup", eventOptions), fromEvent(container, "touchend", eventOptions)).pipe(filter(notDuplicate), map((event) => this.convertEventToPointerInput(event))), "f");
        this.pointerDown$ = __classPrivateFieldGet(this, _InputHandler_pointerDownObserver, "f").pipe(publish());
        this.pointerDown$.connect();
        this.pointerMove$ = __classPrivateFieldGet(this, _InputHandler_moveObserver, "f").pipe(publish());
        this.pointerMove$.connect();
        this.pointerUp$ = __classPrivateFieldGet(this, _InputHandler_pointerUpObserver, "f").pipe(publish());
        this.pointerUp$.connect();
        this.wheel$ = fromEvent(container, "wheel", eventOptions).pipe(map(e => this.fromWheelToScrollEvent(e)), publish());
        this.wheel$.connect();
        this.gesture$ = merge(fromEvent(container, "gesturestart", eventOptions), fromEvent(container, "gesturechange", eventOptions), fromEvent(container, "gestureend", eventOptions)).pipe(map(e => this.fromGestureToScrollEvent(e)), publish());
        this.gesture$.connect();
        // Use GestureEvent for macOS safari, ignore for iOS (TouchEvent will be used instead)
        this.zoom$ = "TouchEvent" in window ? this.wheel$ : merge(this.wheel$, this.gesture$);
        const isValidKeyEvent = (event) => {
            const e = event;
            const elementFromPath = e.composedPath()[0];
            return !e.repeat &&
                (!elementFromPath || !elementFromPath.tagName ||
                    elementFromPath.tagName.toLowerCase() !== "text-element" &&
                        elementFromPath.tagName.toLowerCase() !== "input" &&
                        elementFromPath.tagName.toLowerCase() !== "textarea");
        };
        this.keyDown$ = fromEvent(window, "keydown", eventOptions).pipe(filter(isValidKeyEvent), publish());
        this.keyDown$.connect();
        this.keyUp$ = fromEvent(window, "keyup", eventOptions).pipe(filter(isValidKeyEvent), publish());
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
        const delta = event.deltaY + event.deltaX;
        const speed = event.ctrlKey ? delta / 25 : // Trackpad pinch gesture (Chrome)
            event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? delta / 100 :
                event.deltaMode === WheelEvent.DOM_DELTA_LINE ? delta / 3 :
                    event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? delta * 80 : 0;
        return {
            speed: this.clampScrollSpeed(speed),
            x: event.x,
            y: event.y,
            screenX: event.screenX,
            screenY: event.screenY,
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
            screenX: event.clientX,
            screenY: event.clientY,
            originalEvent: event
        };
    }
    set cursor(cursor) {
        __classPrivateFieldSet(this, _InputHandler_cursor, __classPrivateFieldGet(this, _InputHandler_cursor, "f") || "default", "f");
        if (cursor === "") {
            this.container.classList.remove(__classPrivateFieldGet(this, _InputHandler_cursor, "f"));
            this.container.classList.add("default");
            __classPrivateFieldSet(this, _InputHandler_cursor, "default", "f");
        }
        else if (cursor !== __classPrivateFieldGet(this, _InputHandler_cursor, "f")) {
            this.container.classList.remove(__classPrivateFieldGet(this, _InputHandler_cursor, "f"));
            this.container.classList.add(cursor);
            __classPrivateFieldSet(this, _InputHandler_cursor, cursor, "f");
        }
    }
    get cursor() {
        __classPrivateFieldSet(this, _InputHandler_cursor, __classPrivateFieldGet(this, _InputHandler_cursor, "f") || "default", "f");
        return __classPrivateFieldGet(this, _InputHandler_cursor, "f");
    }
    convertEventToPointerInput(event) {
        const inputEvent = {
            x: 0,
            y: 0,
            screenX: 0,
            screenY: 0,
            originalEvent: event,
            isTouch: typeof TouchEvent !== "undefined" && event instanceof TouchEvent
        };
        if (typeof TouchEvent !== "undefined" && event instanceof TouchEvent) {
            const point = getTouchPoint(event);
            inputEvent.x = point.x;
            inputEvent.y = point.y;
            inputEvent.screenX = point.x;
            inputEvent.screenY = point.y;
            inputEvent.touchCount = event.touches.length;
        }
        else if (typeof MouseEvent !== "undefined" && event instanceof MouseEvent) {
            inputEvent.x = event.x;
            inputEvent.y = event.y;
            inputEvent.screenX = event.screenX;
            inputEvent.screenY = event.screenY;
            inputEvent.mouseButton = event.button;
            inputEvent.anyMouseButtonDown = event.buttons !== 0;
        }
        return inputEvent;
    }
    createTapObservable(options) {
        return this.pointerDown$.pipe(filter(allowInput(options)), switchMap(down => this.pointerUp$.pipe(filter(allowInput(options ? { button: options.button, touchCount: 0 } : undefined)), takeUntil(this.pointerMove$.pipe(delay(TAP_TIME))), filter(up => getScreenDistance(down, up) < TAP_DIST), map(() => down))));
    }
    createSnappedTapObservable(cursor, options) {
        return this.createTapObservable(options).pipe(mergeMap(async (e) => {
            // recalculate for touch because was not calculated on mouse move
            if (e.isTouch)
                await cursor.calculateIntersection(e);
            e.intersection = cursor.intersection;
            return e;
        }), filter(hasIntersection));
    }
    ;
    createDoubleTapObservable(options) {
        const taps = this.createMultiClickObservable(options);
        return taps.pipe(filter(events => events.length === 2), map(events => events[0]));
    }
    createMultiClickObservable(options) {
        const taps = this.createTapObservable(options);
        return taps.pipe(buffer(taps.pipe(debounceTime(DOUBLE_TAP_TIME))));
    }
    createDragObservable(options, onDown, onMove, onUp) {
        let downTime;
        return this.pointerDown$.pipe(filter(e => allowPointerInput(e, options)), mergeMap(async (event) => {
            downTime = performance.now();
            return onDown(event);
        }), mergeMap(down => this.pointerMove$.pipe(takeUntil(controlsReleased(this, options)
            .pipe(tap(onUp))), filter(e => getScreenDistance(down, e) >= TAP_DIST || performance.now() - downTime > TAP_TIME), tap(onMove))));
    }
    createLongTapObservable(options) {
        return this.pointerDown$.pipe(filter(e => allowPointerInput(e, options)), switchMap(down => timer(LONG_TAP_TIME).pipe(takeUntil(merge(this.pointerUp$, this.pointerMove$)), map(() => down))));
    }
}
_InputHandler_cursor = new WeakMap(), _InputHandler_pointerDownObserver = new WeakMap(), _InputHandler_moveObserver = new WeakMap(), _InputHandler_pointerUpObserver = new WeakMap();
export const allowInput = (options) => (e) => allowPointerInput(e, options);
export function allowPointerInput(e, options) {
    return !options || (e.mouseButton === options.button && !e.isTouch) || (e.touchCount === options.touchCount && e.isTouch);
}
export const controlsReleased = (inputs, options) => merge(inputs.pointerUp$.pipe(filter(e => e.mouseButton === options.button || (e.touchCount !== options.touchCount && e.isTouch))), inputs.pointerMove$.pipe(filter(e => !e.isTouch && !e.anyMouseButtonDown || e.isTouch && e.touchCount !== options.touchCount)));
export const hasIntersection = (e) => !!(e && e.intersection);
export const addIntersection = (picker, models) => async (e) => {
    e.intersection = await picker.pick(new Vector2(e.x, e.y), models);
    return e;
};
export function getScreenDistance(ev1, ev2) {
    const e1 = ev1;
    const e2 = ev2;
    const x1 = e1.clientX || e1.x;
    const y1 = e1.clientY || e1.y;
    const x2 = e2.clientX || e2.x;
    const y2 = e2.clientY || e2.y;
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
}
//# sourceMappingURL=InputHandler.js.map