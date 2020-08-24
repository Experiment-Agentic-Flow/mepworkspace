import { ApiContainer } from "./Viewer/ApiContainer";

export interface LoadOptions {
    modelId?: string; // model url will be used if not provided here
    transform?: Matrix4;
    fitToView?: boolean;
}

export type ToolName =
    | ""
    | "selection"
    | "clipPlanes"
    | "textMarkup"
    | "arrowMarkup"
    | "cloudMarkup"
    | "pointMarkup"
    | "lineMarkup"
    | "measurement"
    | "freelineMarkup"
    | any;

export interface Tool {
    name: ToolName;
    enabled: boolean;
    onFinished?: () => void;
}

export interface Vector2 {
    x: number;
    y: number;
}

export interface Vector3 {
    x: number;
    y: number;
    z: number;
}

export interface Quaternion {
    x: number;
    y: number;
    z: number;
    w: number;
}

export interface Face3 {
    a: number;
    b: number;
    c: number;
}

/**
 * @param r [0, 1]
 * @param g [0, 1]
 * @param b [0, 1]
 */
export interface ColorRGB {
    r: number;
    g: number;
    b: number;
}

/**
 * @param r [0, 1]
 * @param g [0, 1]
 * @param b [0, 1]
 * @param a [0, 1]
 */
export interface ColorRGBA {
    r: number;
    g: number;
    b: number;
    a: number;
}

/**
 * @param r [0, 255]
 * @param g [0, 255]
 * @param b [0, 255]
 * @param a [0, 255]
 */
export interface ColorRGBA255 {
    r: number;
    g: number;
    b: number;
    a: number;
}

/**
 * Basic color type
 * RGB range: 0 - 1
 */
export type Color = string | number | ColorRGB;

export interface Ray {
    position: Vector3;
    direction: Vector3;
}

export interface Plane {
    normal: Vector3;
    coplanarPoint: Vector3;
}

export const enum ProjectionType {
    Ortho = "ortho",
    Perspective = "perspective"
}

export interface Camera {
    position?: Vector3;
    quaternion?: Quaternion;
    /** @deprecated use quaternion instead */ lookAt?: Vector3;
    projectionType?: ProjectionType;
    fieldOfView?: number; // widest (horizontal or vertical) camera field of view in degrees
    orthoSize?: number; // half height of orthographic view in world units
}

export interface Matrix4 {
    elements: [
        number, number, number, 0,
        number, number, number, 0,
        number, number, number, 0,
        number, number, number, 1
    ];
}

export interface Box3 {
    max: Vector3;
    min: Vector3;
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

export type CustomLengthFormatter = (lengthInMillimeters: number) => string;

export interface BackgroundGradient {
    topColor: Color,
    bottomColor: Color
}

export declare type BackgroundSetting = Color | BackgroundGradient | HTMLImageElement | HTMLCanvasElement | HTMLImageElement[] | HTMLCanvasElement[];
export interface MaterialAttenuationSetting {mul: number, add: number}

export interface Settings {
    // Animation time for camera animation in milliseconds
    animationTime?: number;

    // Antialiasing setting, leave undefined for automatic based on screen pixel ratio
    antialias?: boolean;

    // Increases depth precision, decreases performance. Use to reduce z-fighting and near plane clipping
    logarithmicDepthBuffer?: boolean;

    // Render true order independent transparency, default is true
    orderIndependentTransparency?: boolean;

    // Render using webgl2 context if available (true by default)
    useWebgl2?: boolean;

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

    snapDistance?: number;

    // Configure material attenuation based on normal vector
    materialAttenuation?: MaterialAttenuationSetting;

    // URL for static content: workers, images, fonts.. etc.
    staticRootUrl?: string;

    analyticsEnabled?: boolean;

    decimals?: number;
    lengthUnit?: LengthUnit;

    customLengthFormatter?: CustomLengthFormatter;
}

export interface Selection extends Map<string, number[]> {
    get(modelId: string): number[];
    has(modelId: string): boolean;
    set(modelId: string, ids: number[]): this;
    delete(modelId: string): boolean;
    setOnly(modelId: string, ids: number[]): void;
    add(modelId: string, ids: number[]): void;
    subtract(modelId: string, ids: number[]): void;
    clear(): void;
}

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

export interface SelectionTool extends Tool {
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], mode: SelectionMode) => Promise<number[]>;
}

export const enum WebglViewerEventName {
    Error = "error",

    // Fired when camera is moved
    NavigationStart = "navigationstart",
    NavigationEnd = "navigationend",

    // Fired when 3D object is dragged
    DragStart = "dragstart",

    // Fired on viewer.activeTool change
    ActiveToolChanged = "active-tool-changed",

    // Fired on selection change.
    Selection = "selection",

    // Fired on object picked
    Pick = "pick"
}

export interface VRManager {
    isAvailable(): Promise<boolean>;
    enabled: boolean;
}

export declare abstract class WebglViewerPlugin {
    version: string;
    abstract readonly name: string;
}

export interface WebglViewer extends HTMLElement {
    /**
     * Settings object for webgl viewer.
     */
    settings: Settings;

    /**
     * Plugin container
     */
    plugins: ApiContainer<WebglViewerPlugin>;

    addPlugin(plugin: WebglViewerPlugin): WebglViewer;

    /**
     * Load Trimbim model from Blob or File.
     */
    load(ref: any, options?: LoadOptions): Promise<void>;

    /**
     * Unload model
     */
    unload(modelId: string, options?: LoadOptions): Promise<void>;

    /**
     * Camera.
     */

    /**
     * Get or set camera.
     */
    getCamera(): Camera;
    setCamera(camera: Camera): Promise<void>;
    fitToView({ modelIds, entityIds, viewPreset }: { modelIds?: string[]; entityIds?: number[]; viewPreset?: ViewPreset; }): Promise<void>;
    getBoundingBox(modelId: string, entityIds: number[]): Promise<Box3>;

    screenshot(): Promise<Blob>;

    selection: Selection;

    vr: VRManager;

    /**
     * Enable one of the availbale tools.
     * var string tool = "" | "clipPlanes" | "markup" | "textMarkup" | "arrowMarkup" | "cloudMarkup" | "measurement"
     * If tool = clip planes, next click on the canvas will determine the position.
     * If tool = markups, moving on the canvas would result in drawing a line.
     * When tool = "", no tool is active, 3D behaves normally.
     */
    activeTool: ToolName;

    tools: ApiContainer<Tool>;

    icons: PointIcons;

    globalOpacity: number;
}

export interface PointIcon {
    id: number;
    iconPath: string;
    position: Vector3;
    size: number;
}

/**
 * An event for retrieving selection ids in models.
 */
export interface SelectionEventDetail {
    count: number
}

/**
 * Fired when object is picked by mouse click or finger tap
 */
export interface PickEventDetail {
    screenPosition: Vector2;
    worldPosition: Vector3;
    mouseButton?: MouseButton;
    touchCount?: number;
    modelId?: string;
    id?: number;
    childrenIds?: number[];
    face?: Face3;
}

export interface PointIcons {
    [Symbol.iterator]: () => Iterator<PointIcon>;

    /**
     * Insert a PointIcon.
     * @param pointIcon data
     */
    add(pointIcon: PointIcon | PointIcon[]): void;

    /**
     * Remove pointIcon by reference.
     * @param pointIcon: pointIcon reference
     */
    remove(pointIcon: PointIcon | PointIcon[]): void;

    /**
     * Remove all pointIcons
     */
    clear(): void;
}
