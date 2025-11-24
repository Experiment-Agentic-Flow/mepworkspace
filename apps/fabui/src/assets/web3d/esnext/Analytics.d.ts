import { SettingsDispatcher } from "./SettingsDispatcher.js";
import { Settings } from "./common.js";
interface EventData {
    hitType: "event";
    eventCategory?: string;
    eventAction?: string;
    eventLabel?: string;
    eventValue?: number | string;
}
interface ExceptionData {
    hitType: "exception";
    description?: string;
    fatal?: boolean;
}
export declare class Analytics {
    private settingsDispatcher;
    private keywords;
    constructor(settingsDispatcher: SettingsDispatcher<Settings>);
    private onError;
    private containsViewerKeyword;
    addViewerErrorStackKeyword(keyword: string): void;
    private get enabled();
    private init;
    private gtag;
    send(data: EventData | ExceptionData): void;
    logLoadEvent(modelId: string): void;
    logError(message: string): void;
    dispose(): void;
}
export {};
