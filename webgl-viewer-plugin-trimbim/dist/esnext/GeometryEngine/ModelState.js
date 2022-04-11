export class ModelState {
    constructor(length) {
        this.length = length;
        this.pickPriorityMask = 3 << 4 /* PICK_PRIORITY */;
        this.state = new Uint8Array(length);
        this.customMaterialIds = new Uint8Array(length);
    }
    isVisible(id) {
        return this.is(id, 1 /* VISIBILITY */);
    }
    isSelected(id) {
        return this.is(id, 2 /* SELECTION */);
    }
    isHovered(id) {
        return this.is(id, 3 /* HOVER */);
    }
    is(id, stateType) {
        const mask = 1 << stateType;
        return !!(this.state[id] & mask);
    }
    set(id, stateType, value) {
        const mask = 1 << stateType;
        this.state[id] = value ? this.state[id] | mask : this.state[id] & ~mask;
    }
    getPickPriority(id) {
        return (this.state[id] & this.pickPriorityMask) >> 4 /* PICK_PRIORITY */;
    }
    resetVisibility() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setVisible(i, true);
        }
    }
    setPickPriority(id, pickPriority) {
        const priorityValue = pickPriority << 4 /* PICK_PRIORITY */;
        const mask = this.state[id];
        this.state[id] = mask & ~this.pickPriorityMask | priorityValue;
    }
    resetPickPriority() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setPickPriority(i, 0 /* NORMAL */);
        }
    }
    setVisible(id, visible) {
        this.set(id, 1 /* VISIBILITY */, visible);
    }
    setSelected(id, selected) {
        this.set(id, 2 /* SELECTION */, selected);
    }
    setHovered(id, hovered) {
        this.set(id, 3 /* HOVER */, hovered);
    }
    clearSelection() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setSelected(i, false);
        }
    }
    resetHovered() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setHovered(i, false);
        }
    }
    resetMaterialIds() {
        this.customMaterialIds.fill(0);
    }
    setCustomMaterialId(id, materialId) {
        this.customMaterialIds[id] = materialId;
    }
    getCustomMaterialId(id) {
        return this.customMaterialIds[id];
    }
}
//# sourceMappingURL=ModelState.js.map