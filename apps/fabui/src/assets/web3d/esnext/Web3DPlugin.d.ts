import { Api } from "./Api.js";
import { QualityPreset } from "./common.js";
export declare abstract class Web3DPlugin {
    get version(): string;
    abstract get name(): string;
    abstract set api(api: Api);
}
export interface QualityAwarePlugin {
    applyQualityPreset(quality: QualityPreset): void;
}
