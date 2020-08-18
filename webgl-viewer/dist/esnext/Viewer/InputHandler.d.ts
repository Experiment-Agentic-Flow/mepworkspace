import { ConnectableObservable, Observable } from "rxjs";
import { Picker } from "./Picker/Picker";
import { Vector3 } from "three";
import { IIntersection } from "./Picker/IIntersection";
import { MouseButton } from "../interfaces";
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
export interface BehaviorOptions {
    touchCount?: number;
    button?: MouseButton;
}
export declare class InputHandler {
    picker: Picker;
    container: HTMLElement;
    private _cursor;
    pointerDown$: ConnectableObservable<PointerInput>;
    private _pointerDownObserver;
    pointerMove$: ConnectableObservable<PointerInput>;
    private _moveObserver;
    pointerUp$: ConnectableObservable<PointerInput>;
    private _pointerUpObserver;
    wheel$: ConnectableObservable<ScrollEvent>;
    gesture$: ConnectableObservable<ScrollEvent>;
    zoom$: Observable<ScrollEvent>;
    contextMenu$: Observable<any>;
    keyDown$: ConnectableObservable<KeyboardEvent>;
    keyUp$: ConnectableObservable<KeyboardEvent>;
    constructor(picker: Picker, container: HTMLElement);
    private clampScrollSpeed;
    private fromWheelToScrollEvent;
    private fromGestureToScrollEvent;
    set cursor(cursor: string);
    get cursor(): string;
    static getInputDistanceVector(inputEvent: PointerInput, previousInputEvent: PointerInput): Vector3;
    private static getTouchInputDistanceVector;
    private convertEventToPointerInput;
}
export declare const isInteractive: (event: PointerInput) => any;
export declare const allowInput: (button: MouseButton, touchCount: number) => (e: PointerInput) => boolean;
export declare function allowPointerInput(e: PointerInput, button: MouseButton, touchCount: number): boolean;
export declare const controlsReleased: (inputs: InputHandler, button: MouseButton, touchCount: number) => Observable<PointerInput>;
export declare const tapBehavior: (inputHandler: InputHandler, options: BehaviorOptions) => Observable<PointerInput>;
export declare const hasIntersection: (e: PointerInput) => boolean;
export declare const addIntersection: (picker: Picker, models?: Model[]) => (e: PointerInput) => Promise<PointerInput>;
export declare const addIntersectionForNavigation: (picker: Picker) => (e: PointerInput) => Promise<PointerInput>;
