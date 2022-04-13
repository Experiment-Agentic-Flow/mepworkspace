import {StateType} from "./WorkerMessages";
import {TrimbimPickPriority} from "../common";

export class ModelState {
    protected readonly pickPriorityMask = 3 << StateType.PICK_PRIORITY;

    protected state: Uint8Array;
    private customMaterialIds: Uint8Array;

    constructor(public length: number) {
        this.state = new Uint8Array(length);
        this.customMaterialIds = new Uint8Array(length);
    }

    isVisible(id: number): boolean {
        return this.is(id, StateType.VISIBILITY);
    }

    isSelected(id: number): boolean {
        return this.is(id, StateType.SELECTION);
    }

    isHovered(id: number): boolean {
        return this.is(id, StateType.HOVER);
    }

    private is(id: number, stateType: StateType): boolean {
        const mask = 1 << stateType;
        return !!(this.state[id] & mask);
    }

    private set(id: number, stateType: StateType, value: boolean): void {
        const mask = 1 << stateType;
        this.state[id] = value ? this.state[id] | mask : this.state[id] & ~mask;
    }

    getPickPriority(id: number): TrimbimPickPriority {
        return (this.state[id] & this.pickPriorityMask) >> StateType.PICK_PRIORITY;
    }

    resetVisibility(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setVisible(i, true);
        }
    }

    setPickPriority(id: number, pickPriority: TrimbimPickPriority): void {
        const priorityValue = pickPriority << StateType.PICK_PRIORITY;
        const mask = this.state[id];
        this.state[id] = mask & ~this.pickPriorityMask | priorityValue;
    }

    resetPickPriority(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setPickPriority(i, TrimbimPickPriority.NORMAL);
        }
    }

    setVisible(id: number, visible: boolean): void {
        this.set(id, StateType.VISIBILITY, visible);
    }

    setSelected(id: number, selected: boolean): void {
        this.set(id, StateType.SELECTION, selected);
    }

    setHovered(id: number, hovered: boolean): void {
        this.set(id, StateType.HOVER, hovered);
    }

    clearSelection(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setSelected(i, false);
        }
    }

    resetHovered(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.setHovered(i, false);
        }
    }

    resetMaterialIds(): void {
        this.customMaterialIds.fill(0);
    }

    setCustomMaterialId(id: number, materialId: number): void {
        this.customMaterialIds[id] = materialId;
    }

    getCustomMaterialId(id: number): number {
        return this.customMaterialIds[id];
    }
}
