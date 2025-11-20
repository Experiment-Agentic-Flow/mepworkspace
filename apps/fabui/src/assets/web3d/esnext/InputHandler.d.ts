import { ConnectableObservable, Observable } from "rxjs";
import { Picker } from "./Picker/Picker.js";
import { IIntersection } from "./Picker/IIntersection.js";
import { MouseButton } from "./common.js";
import { Vector3 } from "three";
import { Model } from "./Model.js";
import { Cursor3D } from "./Picker/Cursor3D.js";
export interface Input {
    x: number;
    y: number;
    screenX: number;
    screenY: number;
    originalEvent: WheelEvent | MouseEvent | TouchEvent | GestureEvent;
    originalEvent2?: WheelEvent | MouseEvent | TouchEvent | GestureEvent;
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
interface GestureEvent extends UIEvent {
    scale: number;
    clientX: number;
    clientY: number;
    readonly altKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
    readonly shiftKey: boolean;
}
export interface XRControllerEvent {
    hand: "right" | "left";
    type: "pressed" | "released";
    buttonId: number;
    position: Vector3;
    rayDirection: Vector3;
    intersection?: IIntersection;
}
export interface PointerObservableOptions {
    touchCount?: number;
    button?: MouseButton;
}
export declare const DOUBLE_TAP_TIME = 250;
export declare class InputHandler {
    #private;
    picker: Picker;
    container: HTMLElement;
    pointerDown$: ConnectableObservable<PointerInput>;
    pointerMove$: ConnectableObservable<PointerInput>;
    pointerUp$: ConnectableObservable<PointerInput>;
    wheel$: ConnectableObservable<ScrollEvent>;
    gesture$: ConnectableObservable<ScrollEvent>;
    zoom$: Observable<ScrollEvent>;
    contextMenu$: Observable<any>;
    keyDown$: ConnectableObservable<KeyboardEvent>;
    keyUp$: ConnectableObservable<KeyboardEvent>;
    xrController$: ConnectableObservable<XRControllerEvent>;
    constructor(picker: Picker, container: HTMLElement);
    private clampScrollSpeed;
    private fromWheelToScrollEvent;
    private fromGestureToScrollEvent;
    set cursor(cursor: string);
    get cursor(): string;
    private convertEventToPointerInput;
    createTapObservable(options: PointerObservableOptions): Observable<PointerInput>;
    createSnappedTapObservable(cursor: Cursor3D, options: PointerObservableOptions): Observable<PointerInput>;
    createDoubleTapObservable(options: PointerObservableOptions): Observable<PointerInput>;
    createMultiClickObservable(options: PointerObservableOptions): Observable<PointerInput[]>;
    createDragObservable(options: PointerObservableOptions, onDown: (e: PointerInput) => PointerInput | Promise<PointerInput>, onMove: (e: PointerInput) => void, onUp: (e: PointerInput) => void): Observable<PointerInput>;
    createPinchObservable(onStart: (e: PointerInput, touchDistance: number) => void, onMove: (e: PointerInput, touchDistance: number) => PointerInput): Observable<PointerInput>;
    createLongTapObservable(options: PointerObservableOptions): Observable<PointerInput>;
    dispose(): void;
}
export declare const allowInput: (options: PointerObservableOptions) => (e: PointerInput) => boolean;
export declare function allowPointerInput(e: PointerInput, options: PointerObservableOptions): boolean;
export declare const controlsReleased: (inputs: InputHandler, options: PointerObservableOptions) => Observable<PointerInput>;
export declare const hasIntersection: (e: PointerInput) => boolean;
export declare const addIntersection: (picker: Picker, models?: Model[]) => (e: PointerInput) => Promise<PointerInput>;
export declare function getScreenDistance(ev1: PointerInput | Touch, ev2: PointerInput | Touch): number;
export {};
