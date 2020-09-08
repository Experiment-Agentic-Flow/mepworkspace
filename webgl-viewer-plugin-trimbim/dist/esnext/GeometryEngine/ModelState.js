export class ModelState {
    constructor(geometryCount) {
        this.pickPriorityOffset = 2;
        this.pickPriorityMask = 3 << this.pickPriorityOffset;
        this.state = new Uint8Array(geometryCount);
        this.state.fill(1 /* VISIBILITY */);
    }
    isVisible(instanceId) {
        return this.is(instanceId, 1 /* VISIBILITY */);
    }
    isSelected(instanceId) {
        return this.is(instanceId, 2 /* SELECTION */);
    }
    is(instanceId, stateType) {
        return !!(this.state[instanceId] & stateType);
    }
    getPickPriority(instanceId) {
        return (this.state[instanceId] & this.pickPriorityMask) >> this.pickPriorityOffset;
    }
    setVisibility(visible, instanceIds) {
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = visible ? mask | 1 /* VISIBILITY */ : mask & ~1 /* VISIBILITY */;
        }
    }
    resetVisibility() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] | 1 /* VISIBILITY */;
        }
    }
    setPickPriority(pickPriority, instanceIds) {
        const priorityValue = pickPriority << this.pickPriorityOffset;
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = mask & ~this.pickPriorityMask | priorityValue;
        }
    }
    resetPickPriority() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] & ~this.pickPriorityMask;
        }
    }
    setSelection(selected, instanceIds) {
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = selected ? mask | 2 /* SELECTION */ : mask & ~2 /* SELECTION */;
        }
    }
    clearSelection() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] & ~2 /* SELECTION */;
        }
    }
}
//# sourceMappingURL=ModelState.js.map