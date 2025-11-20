export class HtmlElementPositioner {
    #htmlObjects;
    #api;
    constructor(api) {
        this.#api = api;
        this.#htmlObjects = new Set();
        this.#api.renderingManager.addBeforeRenderListener(() => this.update());
    }
    addElement(object) {
        if (!this.#htmlObjects.has(object)) {
            this.#api.container.appendChild(object.element);
            this.#htmlObjects.add(object);
        }
    }
    removeElement(object) {
        if (this.#htmlObjects.has(object)) {
            this.#api.container.removeChild(object.element);
            this.#htmlObjects.delete(object);
        }
    }
    getElement(element) {
        return [...this.#htmlObjects].find(e => e.element === element);
    }
    update() {
        const parentClientRect = this.#api.container.getBoundingClientRect();
        for (const htmlObject of this.#htmlObjects)
            htmlObject.updatePosition(parentClientRect);
    }
}
//# sourceMappingURL=HtmlElementPositioner.js.map