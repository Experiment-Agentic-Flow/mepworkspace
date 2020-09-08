import { LitElement } from "lit-element";
import * as interfaces from "../interfaces";
import { Tool } from "../interfaces";
import { Box3 } from "three";
import { Selection } from "./Selection";
import { WebglViewerPlugin } from "./WebglViewerPlugin";
import { PointIconManager } from "./Icons/PointIconManager";
import { ApiContainer } from "./ApiContainer";
import { VRManager } from "./Rendering/VRManager";
import { Model } from "./Model";
export declare class WebglViewer extends LitElement implements interfaces.WebglViewer {
    selection: Selection;
    whenReady: Promise<true>;
    private _resolveReady;
    private _api;
    render(): any;
    constructor(settings?: interfaces.Settings);
    get settings(): interfaces.Settings;
    get globalOpacity(): number;
    set globalOpacity(value: number);
    addPlugin(plugin: WebglViewerPlugin): WebglViewer;
    /**
     * Loads a model using any of the existing plugins.
     * @param  {string|File} ref is an identifier used to load a model.
     * @param  {Object} options?
     * @param  {Matrix4} options.transform? transform the model using 4x4 matrix.
     * @param  {Boolean} options.resetCamera? will fit all models to view after load.
     * @returns Promise
     */
    load(ref: any, options?: interfaces.LoadOptions): Promise<void>;
    /**
     * Unloads loaded model.
     * @param  {string|File} ref is an identifier used to unload a model.
     * @param  {Object} options?
     */
    unload(ref: string, options?: interfaces.LoadOptions): Promise<void>;
    getModel(modelId: string): Model;
    private _initializeApi;
    initApiForJsdom(): void;
    firstUpdated(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    set activeTool(tool: interfaces.ToolName);
    get activeTool(): interfaces.ToolName;
    get tools(): ApiContainer<Tool>;
    get icons(): PointIconManager;
    get plugins(): ApiContainer<interfaces.WebglViewerPlugin>;
    getCamera(): interfaces.Camera;
    setCamera(camera: interfaces.Camera): Promise<void>;
    fitToView(fit?: {
        entityIds?: number[];
        modelIds?: string[];
        viewPreset?: interfaces.ViewPreset;
    }): Promise<void>;
    getBoundingBox(modelId: string, entityIds: number[]): Promise<Box3>;
    screenshot(): Promise<Blob>;
    get vr(): VRManager;
}
