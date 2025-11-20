import { StickyElement } from "./CustomObjects/StickyElement.js";
import { Api } from "./Api.js";
export declare class HtmlElementPositioner {
    #private;
    constructor(api: Api);
    addElement(object: StickyElement): void;
    removeElement(object: StickyElement): void;
    getElement(element: HTMLDivElement): StickyElement;
    update(): void;
}
