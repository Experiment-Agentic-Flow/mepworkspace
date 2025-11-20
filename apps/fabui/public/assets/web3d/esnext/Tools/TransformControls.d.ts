import {
	Object3D,
	Camera,
	MOUSE
} from 'three';
import {Api} from "../Api.js";

export interface TransformControlsEventMap extends Object3DEventMap {
	change: {};
	mouseDown: { mode: TransformControlsMode };
	mouseUp: { mode: TransformControlsMode };
	objectChange: {};
	"camera-changed": { value: unknown };
	"object-changed": { value: unknown };
	"enabled-changed": { value: unknown };
	"axis-changed": { value: unknown };
	"mode-changed": { value: unknown };
	"translationSnap-changed": { value: unknown };
	"rotationSnap-changed": { value: unknown };
	"scaleSnap-changed": { value: unknown };
	"space-changed": { value: unknown };
	"size-changed": { value: unknown };
	"dragging-changed": { value: unknown };
	"showX-changed": { value: unknown };
	"showY-changed": { value: unknown };
	"showZ-changed": { value: unknown };
	"worldPosition-changed": { value: unknown };
	"worldPositionStart-changed": { value: unknown };
	"worldQuaternion-changed": { value: unknown };
	"worldQuaternionStart-changed": { value: unknown };
	"cameraPosition-changed": { value: unknown };
	"cameraQuaternion-changed": { value: unknown };
	"pointStart-changed": { value: unknown };
	"pointEnd-changed": { value: unknown };
	"rotationAxis-changed": { value: unknown };
	"rotationAngle-changed": { value: unknown };
	"eye-changed": { value: unknown };
}

export class TransformControls extends Object3D<TransformControlsEventMap> {

	constructor( api: Api);

	domElement: HTMLElement;

	// API

	camera: Camera;
	object: Object3D | undefined;
	enabled: boolean;
	axis: string | null;
	mode: string;
	translationSnap: number | null;
	rotationSnap: number | null;
	space: string;
	size: number;
	dragging: boolean;
	showX: boolean;
	showY: boolean;
	showZ: boolean;
	readonly isTransformControls: true;
	mouseButtons: {
		LEFT: MOUSE;
		MIDDLE: MOUSE;
		RIGHT: MOUSE;
	};

	attach( object: Object3D ): this;
	detach(): this;
	getMode(): string;
	setMode( mode: string ): void;
	setTranslationSnap( translationSnap: Number | null ): void;
	setRotationSnap( rotationSnap: Number | null ): void;
	setScaleSnap( scaleSnap: Number | null ): void;
	setSize( size: number ): void;
	setSpace( space: string ): void;
	dispose(): void;

}
