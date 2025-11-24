export class Selection extends Map {
    listeners;
    startSelectionEventEmitter(eventDispatcher) {
        this.subscribe((origin) => {
            const count = Array.from(this.keys())
                .reduce((c, current) => c + this.get(current).length, 0);
            eventDispatcher.selected({ count: count, origin: origin });
        });
    }
    setOnly(modelId, ids, origin) {
        super.clear();
        super.set(modelId, ids);
        this.callListeners(origin);
    }
    set(modelId, ids, origin) {
        super.set(modelId, ids);
        this.callListeners(origin);
        return this;
    }
    delete(modelId, origin) {
        const result = super.delete(modelId);
        this.callListeners(origin);
        return result;
    }
    add(modelId, ids, origin) {
        ids = this.has(modelId) ? [...this.get(modelId), ...ids] : ids;
        const set = new Set(ids);
        if (this.has(modelId)) {
            const newSelection = [...set];
            super.set(modelId, newSelection);
        }
        else {
            super.set(modelId, [...set]);
        }
        this.callListeners(origin);
    }
    subtract(modelId, ids, origin) {
        if (this.has(modelId)) {
            const newIds = this.get(modelId).filter(e => !ids.includes(e));
            if (newIds.length > 0)
                super.set(modelId, newIds);
            else
                super.delete(modelId);
        }
        this.callListeners(origin);
    }
    clear(origin) {
        super.clear();
        this.callListeners(origin);
    }
    callListeners(origin) {
        if (this.listeners)
            this.listeners.forEach(l => l(origin));
    }
    subscribe(listener) {
        if (!this.listeners)
            this.listeners = [];
        this.listeners.push(listener);
    }
    unsubscribe(listener) {
        this.listeners.splice(this.listeners.indexOf(listener), 1);
    }
    // Use to perform multiple operations with selection and make listeners be called only once
    change(callback, origin) {
        const origListeners = this.listeners;
        this.listeners = undefined;
        callback();
        this.listeners = origListeners;
        this.callListeners(origin);
    }
}
//# sourceMappingURL=Selection.js.map