import { Api } from "./Api";
import * as interfaces from "../interfaces";
export declare abstract class WebglViewerPlugin implements interfaces.WebglViewerPlugin {
    get version(): string;
    abstract get name(): string;
    abstract set api(api: Api);
}
