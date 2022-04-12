import { SettingsDispatcher } from "./SettingsDispatcher";
import { Settings } from "./common";
interface PageViewData {
    hitType: "pageview";
    title?: string;
    location?: string;
    page?: string;
}
interface EventData {
    hitType: "event";
    eventCategory?: string;
    eventAction?: string;
    eventLabel?: string;
    eventValue?: number;
}
interface ExceptionData {
    hitType: "exception";
    exDescription?: string;
    exFatal?: boolean;
}
export declare class Analytics {
    private settingsDispatcher;
    private keywords;
    constructor(settingsDispatcher: SettingsDispatcher<Settings>);
    private containsViewerKeyword;
    addViewerErrorStackKeyword(keyword: string): void;
    private init;
    private command;
    send(data: EventData | ExceptionData | PageViewData): void;
    logLoadEvent(modelId: string): void;
    logError(message: string): void;
}
export {};
