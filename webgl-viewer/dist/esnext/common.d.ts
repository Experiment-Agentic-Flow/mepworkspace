import { Color, Face, Matrix4, TextureEncoding, ToneMapping, Vector2, Vector3 } from "three";
import { Model } from "./Model";
export declare const enum SnapType {
    FACE = 0,
    LINE = 1,
    POINT = 2
}
export declare const enum GeometryType {
    MESH = 0,
    LINE = 1,
    POINT = 2
}
export interface SnapPick {
    snapType?: SnapType;
    point?: Vector3;
    normal?: Vector3;
    model?: Model;
    id?: number;
    snapLineStart?: Vector3;
    snapLineEnd?: Vector3;
}
export interface LoadOptions {
    modelId?: string;
    transform?: Matrix4;
    fitToView?: boolean;
}
export interface Tool {
    name: string;
    enabled: boolean;
    onFinished?: () => void;
}
export interface SnappingTool extends Tool {
    snapTypes: SnapType[];
    allowedSnapTypes: SnapType[];
}
export interface Ray {
    position: Vector3;
    direction: Vector3;
}
export declare const enum ProjectionType {
    Ortho = "ortho",
    Perspective = "perspective"
}
export declare const enum ViewPreset {
    Axon = "axon",
    Top = "top",
    Bottom = "bottom",
    Front = "front",
    Back = "back",
    Left = "left",
    Right = "right"
}
export declare const enum LengthUnit {
    mm = "mm",
    cm = "cm",
    m = "m",
    km = "km",
    ft = "ft",
    in = "in",
    yd = "yd",
    mi = "mi",
    custom = "custom"
}
export declare type CustomLengthFormatter = (lengthInMeters: number) => string;
export interface BackgroundGradient {
    topColor: Color;
    bottomColor: Color;
}
export declare const enum QualityPreset {
    HighQuality = 1,
    Optimal = 0,
    HighPerformance = -1,
    MaxPerformance = -2
}
export declare type BackgroundSetting = Color | BackgroundGradient | HTMLImageElement | HTMLCanvasElement | HTMLImageElement[] | HTMLCanvasElement[] | string;
export declare const enum MouseButton {
    left = 0,
    middle = 1,
    right = 2
}
export declare const enum SelectionMode {
    Replace = "replace",
    Add = "add",
    Subtract = "subtract",
    AddSubtract = "addSubtract"
}
export declare const enum WebglViewerEventName {
    Error = "error",
    NavigationStart = "navigationstart",
    NavigationEnd = "navigationend",
    DragStart = "dragstart",
    DragEnd = "dragend",
    ActiveToolChanged = "active-tool-changed",
    Selection = "selection",
    Pick = "pick",
    PickMultiClick = "pickMultiClick"
}
/**
 * An event for retrieving selection ids in models.
 */
export interface SelectionEventDetail {
    origin: any;
    count: number;
}
/**
 * Fired when object is picked by mouse click or finger tap
 */
export interface PickEventDetail {
    screenPosition: Vector2;
    worldPosition: Vector3;
    normal?: Vector3;
    mouseButton?: MouseButton;
    touchCount?: number;
    multiClick: number;
    modelId?: string;
    id?: number;
    childrenIds?: number[];
    face?: Face;
}
export interface ErrorEventDetail {
    modelId: string;
    errorMessage: string;
    stackTrace: string;
}
export interface Settings {
    animationTime?: number;
    antialias?: boolean;
    orderIndependentTransparency?: boolean;
    transparencyPeelsCount?: number;
    xrCompatible?: boolean;
    useWebgl2?: boolean;
    useWebgpu?: boolean;
    background?: BackgroundSetting;
    backgroundRotation?: number;
    color?: Color;
    selectionColor?: Color;
    hoverColor?: Color;
    hoverHighlightEnabled?: boolean;
    snapDistance?: number;
    navigationSnapDistance?: number;
    darkModeMaterials?: boolean;
    globalOpacity?: number;
    vertexInterpolationMaterials?: boolean;
    environmentMapUrl?: string;
    environmentMapToneMapping?: ToneMapping;
    environmentMapExposure?: number;
    environmentMapEncoding?: TextureEncoding;
    progressiveRendering?: boolean;
    renderEdges?: boolean;
    debugRenderVertices?: boolean;
    debugVerticesColor?: Color;
    debugRenderWireframe?: boolean;
    debugWireframeColor?: Color;
    continuousRendering?: boolean;
    ssao?: boolean;
    clippingHighlight?: boolean;
    clippingHighlightColor?: Color;
    staticRootUrl?: string;
    sandbox?: boolean;
    analyticsEnabled?: boolean;
    decimals?: number;
    lengthUnit?: LengthUnit;
    customLengthFormatter?: CustomLengthFormatter;
}
export interface ISelectionTool extends Tool {
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], containedOnly: boolean) => Promise<number[]>;
}
export declare const enum ImageMimeType {
    PNG = "image/png",
    JPEG = "image/jpeg",
    WEBP = "image/webp"
}
