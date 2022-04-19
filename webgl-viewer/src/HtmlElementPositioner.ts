import { StickyElement } from "./CustomObjects/StickyElement";

import { Api } from "./Api";

export class HtmlElementPositioner {
    readonly #htmlObjects: Set<StickyElement>;
    #api: Api;

    constructor(api: Api) {
        this.#api = api;
        this.#htmlObjects = new Set();
        this.#api.renderingManager.addBeforeRenderListener(() => this.update());
    }

    addElement(object: StickyElement): void {
        if (!this.#htmlObjects.has(object)) {
            this.#api.container.appendChild(object);
            this.#htmlObjects.add(object);
        }
    }

    removeElement(object: StickyElement): void {
        if (this.#htmlObjects.has(object)) {
            this.#api.container.removeChild(object);
            this.#htmlObjects.delete(object);
        }
    }

    update(): void {
        const parentClientRect = this.#api.container.getBoundingClientRect();
        for (const htmlObject of this.#htmlObjects)
            htmlObject.updatePosition(parentClientRect);
    }
}
