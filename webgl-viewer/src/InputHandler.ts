import { getTouchPoint } from "./Helpers/utils";
import {ConnectableObservable, fromEvent, merge, Observable, timer} from "rxjs";

import {
    buffer,
    debounceTime,
    delay,
    filter,
    map, mergeMap,
    publish,
    switchMap,
    takeUntil,
    tap,
} from "rxjs/operators";

import { Picker } from "./Picker/Picker";
import { IIntersection } from "./Picker/IIntersection";
import { MouseButton } from "./common";
import { Vector2 } from "three";
import { Model } from "./Model";
import {Cursor3D} from "./Picker/Cursor3D";

export interface Input {
    // use for pick position
    x: number;
    y: number;

    // use for delta calculation
    screenX: number;
    screenY: number;

    originalEvent: WheelEvent | MouseEvent | TouchEvent | GestureEvent;
    intersection?: IIntersection;
}

export interface PointerInput extends Input {
    mouseButton?: MouseButton;
    anyMouseButtonDown?: boolean;
    touchCount?: number;
    isTouch: boolean;
}

export interface ScrollEvent extends Input {
    speed: number;
}

// Mac's Safari custom event https://developer.apple.com/documentation/webkitjs/gestureevent
interface GestureEvent extends UIEvent {
    scale: number;
    clientX: number;
    clientY: number;

    readonly altKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
    readonly shiftKey: boolean;
}

export interface PointerObservableOptions {
    touchCount?: number;
    button?: MouseButton;
}

const TAP_TIME = 150;
export const DOUBLE_TAP_TIME = 250;
const LONG_TAP_TIME = 1000;
const TAP_DIST = 12;

export class InputHandler {
    #cursor: string;

    public pointerDown$: ConnectableObservable<PointerInput>;
    #pointerDownObserver: Observable<any>;

    public pointerMove$: ConnectableObservable<PointerInput>;
    #moveObserver: ConnectableObservable<PointerInput>;

    public pointerUp$: ConnectableObservable<PointerInput>;
    #pointerUpObserver: Observable<any>;

    public wheel$: ConnectableObservable<ScrollEvent>;
    public gesture$: ConnectableObservable<ScrollEvent>;
    public zoom$: Observable<ScrollEvent>;
    public contextMenu$: Observable<any>;

    public keyDown$: ConnectableObservable<KeyboardEvent>;

    public keyUp$: ConnectableObservable<KeyboardEvent>;

    constructor(
        public picker: Picker,
        public container: HTMLElement,
    ) {
        const eventOptions = {
            passive: false
        };

        let lastTouchTime: number;
        const notDuplicate = (e: Event) => {
            // OculusBrowser generates both mouse and touch events, filter duplicates
            const now = performance.now();
            if (typeof TouchEvent !== "undefined" && e instanceof TouchEvent)
                lastTouchTime = now;
            if (typeof MouseEvent !== "undefined" && e instanceof MouseEvent)
                return lastTouchTime === undefined || now - lastTouchTime > 1000;
            return true;
        };

        this.#pointerDownObserver = merge(
            fromEvent(container, "mousedown", eventOptions),
            fromEvent(container, "touchstart", eventOptions)
        ).pipe(
            filter(notDuplicate),
            tap((e: Event) => {
                if (e.cancelable)
                    e.preventDefault();
            }),
            map((event: any) => this.convertEventToPointerInput(event))
        );

        this.#moveObserver = merge(
            fromEvent(window, "mousemove", eventOptions), // listen on window to allow drag mouse out of canvas
            fromEvent(container, "touchmove", eventOptions)
        ).pipe(
            filter(notDuplicate),
            map((event: any) => this.convertEventToPointerInput(event)),
            publish()
        ) as ConnectableObservable<PointerInput>;
        this.#moveObserver.connect();

        this.#pointerUpObserver = merge(
            fromEvent(container, "mouseup", eventOptions),
            fromEvent(container, "touchend", eventOptions)
        ).pipe(
            filter(notDuplicate),
            map((event: any) => this.convertEventToPointerInput(event))
        );

        this.pointerDown$ = this.#pointerDownObserver.pipe(
            publish()
        ) as ConnectableObservable<PointerInput>;
        this.pointerDown$.connect();

        this.pointerMove$ = this.#moveObserver.pipe(publish()) as ConnectableObservable<PointerInput>;
        this.pointerMove$.connect();

        this.pointerUp$ = this.#pointerUpObserver.pipe(
            publish()
        ) as ConnectableObservable<PointerInput>;
        this.pointerUp$.connect();

        this.wheel$ = fromEvent(container, "wheel", eventOptions).pipe(
            map(e => this.fromWheelToScrollEvent(e as WheelEvent)),
            publish()
        ) as ConnectableObservable<ScrollEvent>;
        this.wheel$.connect();

        this.gesture$ = merge(
            fromEvent(container, "gesturestart", eventOptions),
            fromEvent(container, "gesturechange", eventOptions),
            fromEvent(container, "gestureend", eventOptions)
        ).pipe(
            map(e => this.fromGestureToScrollEvent(e as GestureEvent)),
            publish()
        ) as ConnectableObservable<ScrollEvent>;
        this.gesture$.connect();

        // Use GestureEvent for macOS safari, ignore for iOS (TouchEvent will be used instead)
        this.zoom$ = "TouchEvent" in window ? this.wheel$ : merge(this.wheel$, this.gesture$);

        const isValidKeyEvent = (event: Event) => {
            const e = event as KeyboardEvent;
            const elementFromPath = e.composedPath()[0] as HTMLElement;
            return !e.repeat &&
                (!elementFromPath || !elementFromPath.tagName ||
                elementFromPath.tagName.toLowerCase() !== "text-element" &&
                elementFromPath.tagName.toLowerCase() !== "input" &&
                elementFromPath.tagName.toLowerCase() !== "textarea");
        }

        this.keyDown$ = fromEvent(window, "keydown", eventOptions).pipe(
            filter(isValidKeyEvent),
            publish()
        ) as ConnectableObservable<KeyboardEvent>;
        this.keyDown$.connect();

        this.keyUp$ = fromEvent(window, "keyup", eventOptions).pipe(
            filter(isValidKeyEvent),
            publish()
        ) as ConnectableObservable<KeyboardEvent>;
        this.keyUp$.connect();

        this.contextMenu$ = fromEvent(container, "contextmenu", eventOptions);
        this.contextMenu$.subscribe(event => {
            event.preventDefault();
        });
    }

    private clampScrollSpeed(speed: number): number {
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

    private fromWheelToScrollEvent(event: WheelEvent): ScrollEvent {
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
    private fromGestureToScrollEvent(event: GestureEvent): ScrollEvent {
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

    set cursor(cursor: string) {
        this.#cursor = this.#cursor || "default";

        if (cursor === "") {
            this.container.classList.remove(this.#cursor);
            this.container.classList.add("default");
            this.#cursor = "default";
        } else if (cursor !== this.#cursor) {
            this.container.classList.remove(this.#cursor);
            this.container.classList.add(cursor);
            this.#cursor = cursor;
        }
    }

    get cursor(): string {
        this.#cursor = this.#cursor || "default";
        return this.#cursor;
    }

    private convertEventToPointerInput(event: TouchEvent | MouseEvent): PointerInput {
        const inputEvent: PointerInput = {
            x: 0,
            y: 0,
            screenX: 0,
            screenY: 0,
            originalEvent: event,
            isTouch: typeof TouchEvent !== "undefined" && event instanceof TouchEvent
        };

        if (typeof TouchEvent !== "undefined" && event instanceof TouchEvent) {
            const point = getTouchPoint(event as TouchEvent);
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

    createTapObservable(options: PointerObservableOptions): Observable<PointerInput> {
        return this.pointerDown$.pipe(
            filter(allowInput(options)),
            switchMap(down =>
                this.pointerUp$.pipe(
                    filter(allowInput(options ? {button: options.button, touchCount: 0} : undefined)),
                    takeUntil(this.pointerMove$.pipe(delay(TAP_TIME))),
                    filter(up => getScreenDistance(down, up) < TAP_DIST),
                    map(() => down)
                )
            )
        );
    }

    createSnappedTapObservable(cursor: Cursor3D, options: PointerObservableOptions): Observable<PointerInput> {
        return this.createTapObservable(options).pipe(
            mergeMap(async e => {
                // recalculate for touch because was not calculated on mouse move
                if (e.isTouch) await cursor.calculateIntersection(e);
                e.intersection = cursor.intersection;
                return e;
            }),
            filter(hasIntersection)
        );
    };

    createDoubleTapObservable(options: PointerObservableOptions): Observable<PointerInput> {
        const taps = this.createMultiClickObservable(options);
        return taps.pipe(
            filter(events => events.length === 2),
            map(events => events[0])
        );
    }

    createMultiClickObservable(options: PointerObservableOptions): Observable<PointerInput[]> {
        const taps = this.createTapObservable(options);
        return taps.pipe(
            buffer(taps.pipe(debounceTime(DOUBLE_TAP_TIME)))
        );
    }

    createDragObservable(options: PointerObservableOptions,
                                         onDown: (e: PointerInput) => PointerInput,
                                         onMove: (e: PointerInput) => void,
                                         onUp: (e: PointerInput) => void): Observable<PointerInput> {
        let downTime: number;
        return this.pointerDown$.pipe(
            filter(e => allowPointerInput(e, options)),
            mergeMap(async event => {
                downTime = performance.now();
                return onDown(event);
            }),
            mergeMap(down =>
                this.pointerMove$.pipe(
                    takeUntil(controlsReleased(this, options)
                        .pipe(tap(onUp))),
                    filter(e => getScreenDistance(down, e) >= TAP_DIST || performance.now() - downTime > TAP_TIME),
                    tap(onMove)
                )
            )
        );
    }

    createLongTapObservable(options: PointerObservableOptions): Observable<PointerInput> {
        return this.pointerDown$.pipe(
            filter(e => allowPointerInput(e, options)),
            switchMap(down =>
                timer(LONG_TAP_TIME).pipe(
                    takeUntil(merge(this.pointerUp$, this.pointerMove$)),
                    map(() => down)
                )
            )
        );
    }
}

export const allowInput = (options: PointerObservableOptions) => (e: PointerInput) =>
    allowPointerInput(e, options);

export function allowPointerInput(e: PointerInput, options: PointerObservableOptions): boolean {
    return !options || (e.mouseButton === options.button && !e.isTouch) || (e.touchCount === options.touchCount && e.isTouch);
}

export const controlsReleased = (inputs: InputHandler, options: PointerObservableOptions) =>
    merge(
        inputs.pointerUp$.pipe(filter(e => e.mouseButton === options.button || (e.touchCount !== options.touchCount && e.isTouch))),
        inputs.pointerMove$.pipe(filter(e => !e.isTouch && !e.anyMouseButtonDown || e.isTouch && e.touchCount !== options.touchCount))
    );

export const hasIntersection = (e: PointerInput) => !!(e && e.intersection);

export const addIntersection = (picker: Picker, models?: Model[]) => async (e: PointerInput): Promise<PointerInput> => {
    e.intersection = await picker.pick(new Vector2(e.x, e.y), models);
    return e;
};

export function getScreenDistance(ev1: PointerInput | Touch, ev2: PointerInput | Touch): number {
    const e1 = ev1 as Touch & PointerInput;
    const e2 = ev2 as Touch & PointerInput;
    const x1 = e1.clientX || e1.x;
    const y1 = e1.clientY || e1.y;
    const x2 = e2.clientX || e2.x;
    const y2 = e2.clientY || e2.y;
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
}
