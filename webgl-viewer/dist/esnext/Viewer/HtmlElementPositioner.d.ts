import { StickyElement } from "../CustomObjects/StickyElement";
import { Api } from "./Api";
export declare class HtmlElementPositioner {
    private _api;
    private readonly _htmlObjects;
    constructor(_api: Api);
    addElement(object: StickyElement): void;
    removeElement(object: StickyElement): void;
    private update;
}
