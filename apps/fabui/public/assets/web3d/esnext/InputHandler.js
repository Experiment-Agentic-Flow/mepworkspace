import { getTouchPoint } from "./Helpers/utils.js";
import { fromEvent, merge, timer } from "rxjs";
import { buffer, debounceTime, delay, filter, map, mergeMap, publish, switchMap, takeUntil, tap, } from "rxjs/operators";
import { Vector2 } from "three";
const TAP_TIME = 150;
export const DOUBLE_TAP_TIME = 250;
const LONG_TAP_TIME = 1000;
const TAP_DIST = 12;
export class InputHandler {
    picker;
    container;
    pointerDown$;
    #pointerDownObserver;
    pointerMove$;
    #moveObserver;
    pointerUp$;
    #pointerUpObserver;
    wheel$;
    gesture$;
    zoom$;
    contextMenu$;
    keyDown$;
    keyUp$;
    xrController$;
    #subscriptions = [];
    constructor(picker, container) {
        this.picker = picker;
        this.container = container;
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
        this.#pointerDownObserver = merge(fromEvent(container, "mousedown", eventOptions), fromEvent(container, "touchstart", eventOptions)).pipe(filter(notDuplicate), tap((e) => {
            if (e.cancelable)
                e.preventDefault();
        }), map((event) => this.convertEventToPointerInput(event)));
        this.#moveObserver = merge(fromEvent(window, "mousemove", eventOptions), // listen on window to allow drag mouse out of canvas
        fromEvent(container, "touchmove", eventOptions)).pipe(filter(notDuplicate), map((event) => this.convertEventToPointerInput(event)), publish());
        this.#subscriptions.push(this.#moveObserver.connect());
        this.#pointerUpObserver = merge(fromEvent(container, "mouseup", eventOptions), fromEvent(container, "touchend", eventOptions)).pipe(filter(notDuplicate), map((event) => this.convertEventToPointerInput(event)));
        this.pointerDown$ = this.#pointerDownObserver.pipe(publish());
        this.#subscriptions.push(this.pointerDown$.connect());
        this.pointerMove$ = this.#moveObserver.pipe(publish());
        this.#subscriptions.push(this.pointerMove$.connect());
        this.pointerUp$ = this.#pointerUpObserver.pipe(publish());
        this.#subscriptions.push(this.pointerUp$.connect());
        this.wheel$ = fromEvent(container, "wheel", eventOptions).pipe(map(e => this.fromWheelToScrollEvent(e)), publish());
        this.#subscriptions.push(this.wheel$.connect());
        this.gesture$ = merge(fromEvent(container, "gesturestart", eventOptions), fromEvent(container, "gesturechange", eventOptions), fromEvent(container, "gestureend", eventOptions)).pipe(map(e => this.fromGestureToScrollEvent(e)), publish());
        this.#subscriptions.push(this.gesture$.connect());
        // Use GestureEvent for macOS safari, ignore for iOS (TouchEvent will be used instead)
        this.zoom$ = "TouchEvent" in window ? this.wheel$ : merge(this.wheel$, this.gesture$);
        const isValidKeyEvent = (event) => {
            const e = event;
            const elementFromPath = e.composedPath()[0];
            // Ignore key events if the target is a text input, textarea or contentEditable element                       
            return !e.repeat &&
                (!elementFromPath || !elementFromPath.tagName ||
                    elementFromPath.tagName.toLowerCase() !== "text-element" &&
                        elementFromPath.tagName.toLowerCase() !== "input" &&
                        elementFromPath.tagName.toLowerCase() !== "textarea" &&
                        elementFromPath.contentEditable !== "true");
        };
        this.keyDown$ = fromEvent(window, "keydown", eventOptions).pipe(filter(isValidKeyEvent), publish());
        this.#subscriptions.push(this.keyDown$.connect());
        this.keyUp$ = fromEvent(window, "keyup", eventOptions).pipe(filter(isValidKeyEvent), publish());
        this.#subscriptions.push(this.keyUp$.connect());
        this.contextMenu$ = fromEvent(container, "contextmenu", eventOptions);
        this.#subscriptions.push(this.contextMenu$.subscribe(event => {
            event.preventDefault();
        }));
        this.xrController$ = fromEvent(container, "xrControllerEvent", eventOptions).pipe(map((event) => event.detail), publish());
        this.#subscriptions.push(this.xrController$.connect());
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
        this.container.style.cursor = cursor || "default";
    }
    get cursor() {
        return this.container.style.cursor || "default";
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
        return this.pointerDown$.pipe(filter(allowInput(options)), switchMap(down => this.pointerUp$.pipe(filter(allowInput(options ? { button: options.button, touchCount: 0 } : undefined)), takeUntil(this.pointerMove$.pipe(delay(TAP_TIME))), filter(up => getScreenDistance(down, up) < TAP_DIST), map((up) => {
            down.originalEvent2 = up.originalEvent;
            return down;
        }))));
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
    createPinchObservable(onStart, onMove) {
        return this.pointerDown$.pipe(filter(event => event.touchCount >= 2), tap(e => onStart(e, getScreenDistance(e.originalEvent.touches[0], e.originalEvent.touches[1]))), mergeMap(() => this.pointerMove$.pipe(filter(event => event.touchCount >= 2), map(e => onMove(e, getScreenDistance(e.originalEvent.touches[0], e.originalEvent.touches[1]))), takeUntil(this.pointerUp$))));
    }
    createLongTapObservable(options) {
        return this.pointerDown$.pipe(filter(e => allowPointerInput(e, options)), switchMap(down => timer(LONG_TAP_TIME).pipe(takeUntil(merge(this.pointerUp$, this.pointerMove$)), map(() => down))));
    }
    dispose() {
        this.#subscriptions.forEach(s => s.unsubscribe());
        this.#subscriptions.length = 0;
    }
}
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
    const x1 = e1.clientX ?? e1.x;
    const y1 = e1.clientY ?? e1.y;
    const x2 = e2.clientX ?? e2.x;
    const y2 = e2.clientY ?? e2.y;
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
}
//# sourceMappingURL=InputHandler.js.map