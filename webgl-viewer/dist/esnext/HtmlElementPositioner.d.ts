import { StickyElement } from "./CustomObjects/StickyElement";
import { Api } from "./Api";
export declare class HtmlElementPositioner {
    #private;
    constructor(api: Api);
    addElement(object: StickyElement): void;
    removeElement(object: StickyElement): void;
    update(): void;
}
