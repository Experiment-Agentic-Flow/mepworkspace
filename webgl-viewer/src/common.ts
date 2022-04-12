import {Color, Face, Matrix4, TextureEncoding, ToneMapping, Vector2, Vector3} from "three";
import {Model} from "./Model";

export const enum SnapType {
    FACE,
    LINE,
    POINT,
}

export const enum GeometryType {
    MESH,
    LINE,
    POINT,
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
    modelId?: string; // model url will be used if not provided here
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

export const enum ProjectionType {
    Ortho = "ortho",
    Perspective = "perspective"
}

export const enum ViewPreset {
    Axon = "axon",
    Top = "top",
    Bottom = "bottom",
    Front = "front",
    Back = "back",
    Left = "left",
    Right = "right"
}

export const enum LengthUnit {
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

export interface BackgroundGradient {
    topColor: Color;
    bottomColor: Color;
}

export const enum QualityPreset {
    HighQuality = 1,
    Optimal = 0,
    HighPerformance = -1,
    MaxPerformance = -2
}

export declare type BackgroundSetting = Color | BackgroundGradient | HTMLImageElement | HTMLCanvasElement | HTMLImageElement[] | HTMLCanvasElement[] | string;

export const enum MouseButton {
    left = 0,
    middle = 1,
    right = 2
}

export const enum SelectionMode {
    Replace = "replace",
    Add = "add",
    Subtract = "subtract",
    AddSubtract = "addSubtract"
}

export const enum WebglViewerEventName {
    // Fired on library internal error, i.e. during parsing of corrupted file or a bug
    Error = "error",

    // Fired when camera is moved
    NavigationStart = "navigationstart",
    NavigationEnd = "navigationend",

    // Fired when 3D object is dragged
    DragStart = "dragstart",
    DragEnd = "dragend",

    // Fired on viewer.activeTool change
    ActiveToolChanged = "active-tool-changed",

    // Fired on selection change.
    Selection = "selection",

    // Fired on object picked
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
    // Animation time for camera animation in milliseconds
    animationTime?: number;

    // Antialiasing setting, leave undefined for automatic based on screen pixel ratio
    antialias?: boolean;

    // Render true order independent transparency, default is true
    orderIndependentTransparency?: boolean;

    // Number of layers of order independent transparency to render
    transparencyPeelsCount?: number;

    // Allow XR, default false. Might have performance impact
    xrCompatible?: boolean;

    // Render using webgl2 context if available (true by default)
    useWebgl2?: boolean;

    // Render using webgpu context (false by default)
    useWebgpu?: boolean;

    // Sets canvas background. Can be set to a color, image, or a cubemap
    background?: BackgroundSetting;

    // Sets skybox background rotation angle, value is degree from 0 to 360
    backgroundRotation?: number;

    // Foreground color that should be contrasted to background, used for cursors, markup and selection controls
    color?: Color;

    // Color used for selection effect
    selectionColor?: Color;

    // Color used for highlighting objects hovered with mouse
    hoverColor?: Color;

    hoverHighlightEnabled?: boolean;

    // picking snap distance in pixels
    snapDistance?: number;

    // navigation picking snap distance in pixels
    navigationSnapDistance?: number;

    // Make materials look better on dark background
    darkModeMaterials?: boolean;

    // makes all native materials transparent
    globalOpacity?: number;

    // Calculate materials in vertex shader instead of fragment - lower quality, better performance
    vertexInterpolationMaterials?: boolean;

    // Use HDR cubemap for scene lighting, supported format is RGBE and EXR
    environmentMapUrl?: string;
    environmentMapToneMapping?: ToneMapping;
    environmentMapExposure?: number;
    environmentMapEncoding?: TextureEncoding;

    // Simplify rendering on camera movements for smoother frame rate, default true
    progressiveRendering?: boolean;

    // Render toon-like geometry edges, default true
    renderEdges?: boolean;

    // Render debug
    debugRenderVertices?: boolean;
    debugVerticesColor?: Color;
    debugRenderWireframe?: boolean;
    debugWireframeColor?: Color;

    // when false, image is rendered only on camera or object change, when true render on every frame update (useful for debugging)
    continuousRendering?: boolean;

    // Screen space ambient occlusion, default true
    ssao?: boolean;

    // Highlight clipped geometry edges to be distinguished from non-clipped, default true
    clippingHighlight?: boolean;

    // Color for highlighting edges of the clipped geometry
    clippingHighlightColor?: Color;

    // URL for static content: workers, images, fonts.. etc.
    staticRootUrl?: string;

    // make it possible to embed viewer in sandbox iframe, default false
    sandbox?: boolean;

    // Send usage data, default true
    analyticsEnabled?: boolean;

    // Number of decimal digits for number formtatting, default 2
    decimals?: number;

    // Length units, default m (meters)
    lengthUnit?: LengthUnit;

    // Custom formatter for length values
    customLengthFormatter?: CustomLengthFormatter;
}

export interface ISelectionTool extends Tool {
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], containedOnly: boolean) => Promise<number[]>;
}

export const enum ImageMimeType {
    PNG = "image/png",
    JPEG = "image/jpeg",
    WEBP = "image/webp"
}