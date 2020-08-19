import { ApiContainer } from "./Viewer/ApiContainer";
export interface LoadOptions {
    modelId?: string;
    transform?: Matrix4;
    fitToView?: boolean;
}
export declare type ToolName = "" | "selection" | "clipPlanes" | "textMarkup" | "arrowMarkup" | "cloudMarkup" | "pointMarkup" | "lineMarkup" | "measurement" | "freelineMarkup" | any;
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
export declare type Color = string | number | ColorRGB;
export interface Ray {
    position: Vector3;
    direction: Vector3;
}
export interface Plane {
    normal: Vector3;
    coplanarPoint: Vector3;
}
export declare const enum ProjectionType {
    Ortho = "ortho",
    Perspective = "perspective"
}
export interface Camera {
    position?: Vector3;
    quaternion?: Quaternion;
    /** @deprecated use quaternion instead */ lookAt?: Vector3;
    projectionType?: ProjectionType;
    fieldOfView?: number;
    orthoSize?: number;
}
export interface Matrix4 {
    elements: [number, number, number, 0, number, number, number, 0, number, number, number, 0, number, number, number, 1];
}
export interface Box3 {
    max: Vector3;
    min: Vector3;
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
export declare type CustomLengthFormatter = (lengthInMillimeters: number) => string;
export interface BackgroundGradient {
    topColor: Color;
    bottomColor: Color;
}
export declare type BackgroundSetting = Color | BackgroundGradient | HTMLImageElement | HTMLCanvasElement | HTMLImageElement[] | HTMLCanvasElement[];
export interface MaterialAttenuationSetting {
    mul: number;
    add: number;
}
export interface Settings {
    animationTime?: number;
    antialias?: boolean;
    logarithmicDepthBuffer?: boolean;
    orderIndependentTransparency?: boolean;
    useWebgl2?: boolean;
    background?: BackgroundSetting;
    backgroundRotation?: number;
    color?: Color;
    selectionColor?: Color;
    hoverColor?: Color;
    hoverHighlightEnabled?: boolean;
    snapDistance?: number;
    materialAttenuation?: MaterialAttenuationSetting;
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
export interface SelectionTool extends Tool {
    mode: SelectionMode;
    onChange: (modelId: string, ids: number[], mode: SelectionMode) => Promise<number[]>;
}
export declare const enum WebglViewerEventName {
    Error = "error",
    NavigationStart = "navigationstart",
    NavigationEnd = "navigationend",
    DragStart = "dragstart",
    ActiveToolChanged = "active-tool-changed",
    Selection = "selection",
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
    fitToView({ modelIds, entityIds, viewPreset }: {
        modelIds?: string[];
        entityIds?: number[];
        viewPreset?: ViewPreset;
    }): Promise<void>;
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
    count: number;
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
