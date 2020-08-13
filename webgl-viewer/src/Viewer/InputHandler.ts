import { getTouchPoint } from "./Helpers/Utils";
import { ConnectableObservable, fromEvent, merge, Observable } from "rxjs";

import {
    buffer,
    debounceTime,
    delay,
    filter,
    map,
    publish,
    switchMap,
    takeUntil,
    tap,
    mergeMap
} from "rxjs/operators";

import { Picker } from "./Picker/Picker";
import { Vector3 } from "three";
import { IIntersection } from "./Picker/IIntersection";
import { MouseButton } from "../interfaces";
import { Vector2 } from "three";
import { Model } from "./Model";

export interface Input {
    x: number;
    y: number;
    originalEvent: ScrollEvent | MouseEvent | TouchEvent | UIEvent;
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
}

export interface BehaviorOptions {
    touchCount?: number;
    button?: MouseButton;
}

export class InputHandler {
    private _cursor: string;

    public pointerDown$: ConnectableObservable<PointerInput>;
    private _pointerDownObserver: Observable<any>;

    public pointerMove$: ConnectableObservable<PointerInput>;
    private _moveObserver: ConnectableObservable<PointerInput>;

    public pointerUp$: ConnectableObservable<PointerInput>;
    private _pointerUpObserver: Observable<any>;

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

        this._pointerDownObserver = merge(
            fromEvent(container, "mousedown", eventOptions),
            fromEvent(container, "touchstart", eventOptions)
        ).pipe(
            tap((e: any) => e.preventDefault()),
            map((event: any) => this.convertEventToPointerInput(event))
        );

        this._moveObserver = merge(
            fromEvent(window, "mousemove", eventOptions),
            fromEvent(window, "touchmove", eventOptions)
        ).pipe(map((event: any) => this.convertEventToPointerInput(event)), publish()) as ConnectableObservable<PointerInput>;
        this._moveObserver.connect();

        this._pointerUpObserver = merge(
            fromEvent(window, "mouseup", eventOptions),
            fromEvent(window, "touchend", eventOptions)
        ).pipe(map((event: any) => this.convertEventToPointerInput(event)));

        this.pointerDown$ = this._pointerDownObserver.pipe(
            publish()
        ) as ConnectableObservable<PointerInput>;
        this.pointerDown$.connect();

        this.pointerMove$ = this._moveObserver.pipe(publish()) as ConnectableObservable<PointerInput>;
        this.pointerMove$.connect();

        this.pointerUp$ = this._pointerUpObserver.pipe(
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

        this.keyDown$ = fromEvent(document, "keydown", eventOptions).pipe(
            filter(e => !(e as KeyboardEvent).repeat),
            publish()
        ) as ConnectableObservable<KeyboardEvent>;
        this.keyDown$.connect();

        this.keyUp$ = fromEvent(document, "keyup", eventOptions).pipe(
            filter(e => !(e as KeyboardEvent).repeat),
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
    private fromGestureToScrollEvent(event: GestureEvent): ScrollEvent {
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

    set cursor(cursor: string) {
        this._cursor = this._cursor || "default";

        if (cursor === "") {
            this.container.classList.remove(this._cursor);
            this.container.classList.add("default");
            this._cursor = "default";
        } else if (cursor !== this._cursor) {
            this.container.classList.remove(this._cursor);
            this.container.classList.add(cursor);
            this._cursor = cursor;
        }
    }

    get cursor(): string {
        this._cursor = this._cursor || "default";
        return this._cursor;
    }

    static getInputDistanceVector(inputEvent: PointerInput, previousInputEvent: PointerInput): Vector3 {
        if (inputEvent.isTouch && inputEvent.originalEvent instanceof TouchEvent &&
            previousInputEvent.isTouch && previousInputEvent.originalEvent instanceof TouchEvent) {
            return InputHandler.getTouchInputDistanceVector(
                previousInputEvent.originalEvent.touches[0],
                inputEvent.originalEvent.touches[0],
                previousInputEvent.originalEvent.touches[1],
                inputEvent.originalEvent.touches[1]
            );
        }
        else {
            const oldPoint = new Vector3(previousInputEvent.x, previousInputEvent.y);
            const newPoint = new Vector3(inputEvent.x, inputEvent.y);
            return new Vector3().subVectors(newPoint, oldPoint);
        }
    }

    private static getTouchInputDistanceVector(
        oldFirstPoint: Touch,
        newFirstPoint: Touch,
        oldSecondPoint: Touch,
        newSecondPoint: Touch
    ): Vector3 {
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

    private convertEventToPointerInput = (() => {
        let previousEvent: TouchEvent | MouseEvent;

        return (event: TouchEvent | MouseEvent): PointerInput => {
            const inputEvent: PointerInput = {
                x: 0,
                y: 0,
                originalEvent: event,
                isTouch: typeof TouchEvent !== "undefined" && event instanceof TouchEvent
            };

            if (typeof TouchEvent !== "undefined" && event instanceof TouchEvent) {
                const point = getTouchPoint(event as TouchEvent);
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
}

export const isInteractive = (event: PointerInput) => {
    const intersection = event.intersection;
    if (intersection && intersection.object) {
        return intersection.object.userData.interactive;
    } else {
        return false;
    }
};

export const allowInput = (button: MouseButton, touchCount: number) => (e: PointerInput) =>
    allowPointerInput(e, button, touchCount);

export function allowPointerInput(e: PointerInput, button: MouseButton, touchCount: number): boolean {
    return (e.mouseButton === button && !e.isTouch) || (e.touchCount === touchCount && e.isTouch);
}

export const controlsReleased = (inputs: InputHandler, button: MouseButton, touchCount: number) =>
    merge(
        inputs.pointerUp$.pipe(filter(e => e.mouseButton === button || (e.touchCount !== touchCount && e.isTouch))),
        inputs.pointerMove$.pipe(filter(e => !e.isTouch && !e.anyMouseButtonDown || e.isTouch && e.touchCount !== touchCount))
    );

export const tapBehavior = (inputHandler: InputHandler, options: BehaviorOptions): Observable<PointerInput> => {
    const { button, touchCount } = options;
    return inputHandler.pointerDown$.pipe(
        filter(allowInput(button, touchCount)),
        switchMap(down =>
            inputHandler.pointerUp$.pipe(
                filter(allowInput(button, 0)),
                takeUntil(inputHandler.pointerMove$.pipe(delay(150))),
                tap(up => up.intersection = down.intersection)
            )
        )
    );
};

export const hasIntersection = (e: PointerInput) => !!(e && e.intersection);

export const addIntersection = (picker: Picker, models?: Model[]) => async (e: PointerInput): Promise<PointerInput> => {
    e.intersection = await picker.pick(new Vector2(e.x, e.y), models);
    return e;
};

export const addIntersectionForNavigation = (picker: Picker) => async (e: PointerInput): Promise<PointerInput> => {
    e.intersection = await picker.pickForNavigation(new Vector2(e.x, e.y));
    return e;
};
