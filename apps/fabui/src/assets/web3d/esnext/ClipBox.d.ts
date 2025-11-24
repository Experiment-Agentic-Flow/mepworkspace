import { Box3, Mesh, Object3D, Quaternion, Ray, Scene, Texture, Vector3 } from "three";
import { Api } from "./Api.js";
import { Web3DCamera } from "./Rendering/Web3DCamera.js";
import { RenderingManager } from "./Rendering/RenderingManager.js";
import { MeshPoints } from "./CustomObjects/MeshPoints.js";
export declare const enum ClipBoxMode {
    EDIT = "edit",// box drag handles are visible, box can be resized.
    MOVE = "move"
}
export declare const enum ClipBoxVisualState {
    CONTROLS_VISIBLE = "controlsVisible",// the object icon and edges are visible, but no selection effect.
    CONTROLS_INVISIBLE = "controlsHidden",// the object icon and edges are hidden, but the object is still in the scene. Not sure if this is needd or "removed" can be used.
    SELECTED_FOR_MOVE = "selectedForMove",// the object is selected for moving, the icon is invisible and the edges and box are highlighted.
    SELECTED_FOR_RESIZE = "selectedForResize"
}
export declare class ClipBox extends Object3D {
    private _api;
    private _scissor;
    private _scissorBg;
    private _square;
    private renderingManager;
    private handleScene;
    handle: MeshPoints;
    faceHandles: MeshPoints[];
    cornerHandles: MeshPoints[];
    origin?: any;
    boxMesh: Mesh;
    maxBoundingBox: Box3;
    faceDirections: Vector3[];
    private box;
    private readonly _color;
    private readonly _positionSigns;
    private _boxGeometryColors;
    private _boxGeometry;
    private _boxMeshMaterial;
    private boxLines;
    private localCornerPositions;
    private minusXDragPlane;
    private plusXDragPlane;
    private minusYDragPlane;
    private plusYDragPlane;
    private plusZDragPlane;
    private minusZDragPlane;
    private _selected;
    private _handleMaterial;
    private _handleBgMaterial;
    private _faceHandleMaterial;
    private _faceHandleMaterialBehind;
    private _cornerHandleMaterial;
    private _cornerHandleMaterialBehind;
    private travelRay;
    private translatingHandleIndex;
    private _tmpRay;
    private forwardHandles;
    private backwardHandles;
    private maxHandleIndex;
    private _onSelectionChange;
    private _clipBoxVisualState;
    private _tmpVector3;
    get selected(): boolean;
    getBox(): Box3;
    getWorldBoundingBox(): Box3;
    constructor(_api: Api, _scissor: Texture, _scissorBg: Texture, _square: Texture, container: HTMLElement, camera: Web3DCamera, renderingManager: RenderingManager, handleScene: Scene, visible?: boolean);
    subscribeSelectionChange(callback: (value: boolean) => void): void;
    updateVisualState(visualState: ClipBoxVisualState): void;
    addVisualBox(): void;
    removeVisualBox(): void;
    addMainHandle(): void;
    removeMainHandle(): void;
    addDragHandles(): void;
    removeDragHandles(): void;
    getPickableHandles(): MeshPoints[];
    update(position: Vector3, quaternion: Quaternion, size: Vector3): void;
    updateDragHandlePositions(): void;
    updateFromCenterAndBox(center: Vector3, box: Box3): void;
    select(): void;
    deselect(): void;
    showLinesAsSelected(): void;
    showLinesAsDeselected(): void;
    translateHandle(ray: Ray): void;
    setTranslatingHandle(handleId: number): void;
    getHandleFromIndex(handleIndex: number): MeshPoints | undefined;
    getHandleIndexFromId(handleId: number): number;
    setMaxBoundingBox(box: Box3): void;
    private setInitialHandlePositions;
    private isIntersectionPointInWorldBoundingBox;
    private moveFaceHandle;
    private moveCornerHandle;
    private updateBoxFromFaceHandle;
    private createHandle;
    private createFaceHandle;
    private createCornerHandle;
    private createCornerPositions;
    private createBoxMesh;
    private updateBoxSize;
    private updateBoxMesh;
    private _updateVisualState;
    private updateHandleColor;
    private setBoxGeometrySize;
    private createBoxLines;
    private addBoxLines;
    private removeBoxLines;
    private updateBoxLines;
    private setTravelRayFromHandleIndex;
}
