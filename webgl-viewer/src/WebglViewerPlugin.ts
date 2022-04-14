import { Api } from "./Api";
import { version } from "./Version";
import {QualityPreset} from "./common";

export abstract class WebglViewerPlugin {
    get version(): string {
        return version;
    }

    abstract get name(): string;
    abstract set api(api: Api);
}

export interface QualityAwarePlugin {
    applyQualityPreset(quality: QualityPreset): void;
}
