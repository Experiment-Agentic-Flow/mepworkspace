import { Color, Face, Matrix4, ToneMapping, Vector2, Vector3, ColorSpace } from "three";
import { Model } from "./Model.js";
export declare const enum AxisColor {
    X = 16725587,
    Y = 9100032,
    Z = 2920447
}
export declare const enum SnapType {
    FACE = 0,
    LINE = 1,
    POINT = 2,
    CENTER_LINE = 3,
    CENTER_POINT = 4,
    CONTROL_POINT = 5,
    MIDPOINT = 6,
    PERPENDICUAR_POINT = 7,
    INTERSECTION_POINT = 8
}
export declare const enum GeometryType {
    MESH = 0,
    LINE = 1,
    POINT = 2
}
export interface Geometry {
    transform: Matrix4;
    indices?: ArrayLike<number>;
    positions?: ArrayLike<number>;
    normals?: ArrayLike<number>;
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
export interface SnappingTool {
    snapTypes: SnapType[];
    allowedSnapTypes: SnapType[];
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
export type CustomLengthFormatter = (lengthInMeters: number) => string;
export type CustomAreaFormatter = (areaInSquareMetres: number) => string;
export type CustomAngleFormatter = (angleInRadians: number) => string;
export type CustomSlopeAngleFormatter = (verticalHeight: number, horizontalHeight?: number) => string;
export interface SnapTooltipConfig {
    enabled: boolean;
    delay: number;
    formatter?: SnapTooltipFormatter;
}
export type SnapTooltipFormatter = (text: string, snapType?: SnapType, geometryType?: GeometryType) => string;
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
export declare type BackgroundSetting = Color | BackgroundGradient | HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap | // texture
Array<HTMLImageElement | HTMLCanvasElement | ImageBitmap> | // cubemap atlas
string;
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
export declare const enum Web3DEventName {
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
    hover?: boolean;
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
export declare const enum ClipPlaneEventName {
    Added = "clipplaneadded",
    Modified = "clipplanemodified",
    Removed = "clipplaneremoved",
    RotationEnabled = "clipplanerotationenabled",
    RotationDisabled = "clipplanerotationdisabled",
    BoxAdded = "clipboxadded",
    BoxModified = "clipboxmodified",
    BoxRemoved = "clipboxremoved",
    BoxMoveEnabled = "clipboxmoveenabled",
    BoxMoveDisabled = "clipboxmovedisabled"
}
export interface Settings {
    animationTime?: number;
    /** @deprecated use fxaa instead */
    antialias?: boolean;
    msaa?: boolean;
    fxaa?: boolean;
    orderIndependentTransparency?: boolean;
    transparencyPeelsCount?: number;
    /** @deprecated dont use, xr mode is switched on automatically, use msaa for antialiasing */
    xrCompatible?: boolean;
    useWebgpu?: boolean;
    background?: BackgroundSetting;
    backgroundAlpha?: number;
    backgroundRotation?: number;
    color?: Color;
    selectionColor?: Color;
    hoverColor?: Color;
    hoverHighlightEnabled?: boolean;
    snapDistance?: number;
    navigationSnapDistance?: number;
    darkModeMaterials?: boolean;
    globalOpacity?: number;
    forceDoubleSideMaterials?: boolean;
    vertexInterpolationMaterials?: boolean;
    environmentMapUrl?: string;
    environmentMapToneMapping?: ToneMapping;
    environmentMapExposure?: number;
    environmentMapColorSpace?: ColorSpace;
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
    customAreaFormatter?: CustomAreaFormatter;
    customAngleFormatter?: CustomAngleFormatter;
    customSlopeAngleFormatter?: CustomSlopeAngleFormatter;
    maxMemoryCache?: number;
    maxGpuMemoryCache?: number;
    clipPlaneColor?: Color;
    clipPlaneCuts?: boolean;
    intersectingClipPlanes?: boolean;
    snapTooltipConfig?: SnapTooltipConfig;
}
export interface ISelectionTool {
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], containedOnly: boolean) => Promise<number[]>;
}
export declare const enum ImageMimeType {
    PNG = "image/png",
    JPEG = "image/jpeg",
    WEBP = "image/webp"
}
