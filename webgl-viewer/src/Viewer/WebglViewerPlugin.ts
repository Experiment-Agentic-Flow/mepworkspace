import { Api } from "./Api";
import * as interfaces from "../interfaces";
import { version } from "./Version";

export abstract class WebglViewerPlugin implements interfaces.WebglViewerPlugin {
    get version(): string {
        return version;
    }

    abstract get name(): string;
    abstract set api(api: Api);
}
