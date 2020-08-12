import { Settings } from "./Settings";
export declare class Analytics {
    private settings;
    private keywords;
    constructor(settings: Settings);
    private isViewerStack;
    addViewerErrorStackKeyword(keyword: string): void;
    private init;
    private command;
    private send;
    logLoadEvent(modelId: string): void;
    logError(message: string): void;
}
