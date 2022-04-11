import { Settings, LoadOptions, QualityPreset, Tool, ImageMimeType } from "./common";
import { Vector2 } from "three";
import { Selection } from "./Selection";
import { WebglViewerPlugin } from "./WebglViewerPlugin";
import { ApiContainer } from "./ApiContainer";
import { XRManager } from "./Rendering/XRManager";
import { Model } from "./Model";
import { PublicCamera } from "./PublicCamera";
export declare class WebglViewer extends HTMLElement {
    #private;
    /** @deprecated backward compatibility */
    private get _api();
    constructor(settings?: Settings);
    initWebgpu(): Promise<void>;
    get settings(): Settings;
    /** @deprecated use applyQualityPreset */
    activateQualityPreset(quality: QualityPreset): void;
    applyQualityPreset(quality: QualityPreset): void;
    /** @deprecated use settings.globalOpacity */
    get globalOpacity(): number;
    /** @deprecated use settings.globalOpacity */
    set globalOpacity(value: number);
    addPlugin(p: WebglViewerPlugin): WebglViewer;
    load(ref: any, options?: LoadOptions): Promise<Model>;
    unload(modelId: string, options?: LoadOptions): Promise<void>;
    getModel<T extends Model>(modelId: string, type?: new (...params: any) => T): T;
    getModels(): Model[];
    private createShadowDom;
    set activeTool(tool: string);
    get activeTool(): string;
    get tools(): ApiContainer<Tool>;
    get plugins(): ApiContainer<WebglViewerPlugin>;
    screenshot(size?: Vector2, type?: ImageMimeType, quality?: number): Promise<Blob>;
    get selection(): Selection;
    get camera(): PublicCamera;
    get xr(): XRManager;
    /** @deprecated use this.xr */
    get vr(): XRManager;
}
