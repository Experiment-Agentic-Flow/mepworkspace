export class ModelState {
    length;
    pickPriorityMask = 3 << 5 /* StateType.PICK_PRIORITY */;
    state;
    customMaterialIds;
    constructor(length) {
        this.length = length;
        this.state = new Uint8Array(length);
        this.customMaterialIds = new Uint16Array(length);
    }
    isVisible(id) {
        return this.is(id, 1 /* StateType.VISIBILITY */);
    }
    isSelfVisible(id) {
        return this.is(id, 2 /* StateType.SELF_VISIBILITY */);
    }
    isSelected(id) {
        return this.is(id, 3 /* StateType.SELECTION */);
    }
    isHovered(id) {
        return this.is(id, 4 /* StateType.HOVER */);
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
        return (this.state[id] & this.pickPriorityMask) >> 5 /* StateType.PICK_PRIORITY */;
    }
    resetVisibility() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setVisible(i, true);
        }
    }
    resetSelfVisibility() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setSelfVisible(i, true);
        }
    }
    setPickPriority(id, pickPriority) {
        const priorityValue = pickPriority << 5 /* StateType.PICK_PRIORITY */;
        const mask = this.state[id];
        this.state[id] = mask & ~this.pickPriorityMask | priorityValue;
    }
    resetPickPriority() {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setPickPriority(i, 0 /* TrimbimPickPriority.NORMAL */);
        }
    }
    setVisible(id, visible) {
        this.set(id, 1 /* StateType.VISIBILITY */, visible);
    }
    setSelfVisible(id, visible) {
        this.set(id, 2 /* StateType.SELF_VISIBILITY */, visible);
    }
    setSelected(id, selected) {
        this.set(id, 3 /* StateType.SELECTION */, selected);
    }
    setHovered(id, hovered) {
        this.set(id, 4 /* StateType.HOVER */, hovered);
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
        if (materialId > 65535)
            throw new Error("Material ID 16 bit overflow");
        this.customMaterialIds[id] = materialId;
    }
    getCustomMaterialId(id) {
        return this.customMaterialIds[id];
    }
}
//# sourceMappingURL=ModelState.js.map