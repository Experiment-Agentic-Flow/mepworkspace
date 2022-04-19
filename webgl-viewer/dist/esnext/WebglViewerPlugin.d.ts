import { Api } from "./Api";
import { QualityPreset } from "./common";
export declare abstract class WebglViewerPlugin {
    get version(): string;
    abstract get name(): string;
    abstract set api(api: Api);
}
export interface QualityAwarePlugin {
    applyQualityPreset(quality: QualityPreset): void;
}
