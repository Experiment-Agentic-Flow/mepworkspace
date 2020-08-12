export class HtmlElementPositioner {
    constructor(_api) {
        this._api = _api;
        this._htmlObjects = new Set();
        _api.renderingManager.addOnRenderListener(() => this.update());
    }
    addElement(object) {
        if (!this._htmlObjects.has(object)) {
            this._api.container.appendChild(object);
            this._htmlObjects.add(object);
        }
    }
    removeElement(object) {
        if (this._htmlObjects.has(object)) {
            this._api.container.removeChild(object);
            this._htmlObjects.delete(object);
        }
    }
    update() {
        const parentClientRect = this._api.container.getBoundingClientRect();
        for (const htmlObject of this._htmlObjects)
            htmlObject.updatePosition(parentClientRect);
    }
}
//# sourceMappingURL=HtmlElementPositioner.js.map