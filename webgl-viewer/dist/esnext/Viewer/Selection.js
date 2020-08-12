export class Selection extends Map {
    constructor() {
        super(...arguments);
        this.listeners = [];
    }
    startSelectionEventEmitter(eventDispatcher) {
        this.subscribe(() => {
            const count = Array.from(this.keys())
                .reduce((c, current) => c + this.get(current).length, 0);
            eventDispatcher.selected({ count: count });
        });
    }
    setOnly(modelId, ids) {
        super.clear();
        super.set(modelId, ids);
        this.callListeners();
    }
    set(modelId, ids) {
        super.set(modelId, ids);
        this.callListeners();
        return this;
    }
    delete(modelId) {
        const result = super.delete(modelId);
        this.callListeners();
        return result;
    }
    add(modelId, ids) {
        ids = this.has(modelId) ? [...this.get(modelId), ...ids] : ids;
        const set = new Set(ids);
        if (this.has(modelId)) {
            const newSelection = [...set];
            super.set(modelId, newSelection);
        }
        else {
            super.set(modelId, [...set]);
        }
        this.callListeners();
    }
    subtract(modelId, ids) {
        if (this.has(modelId)) {
            const newIds = this.get(modelId).filter(e => !ids.includes(e));
            if (newIds.length > 0)
                this.set(modelId, newIds);
            else
                this.delete(modelId);
        }
        this.callListeners();
    }
    clear() {
        super.clear();
        this.callListeners();
    }
    callListeners() {
        this.listeners.forEach(l => l());
    }
    subscribe(listener) {
        this.listeners.push(listener);
    }
    unsubscribe(listener) {
        this.listeners.splice(this.listeners.indexOf(listener), 1);
    }
}
//# sourceMappingURL=Selection.js.map