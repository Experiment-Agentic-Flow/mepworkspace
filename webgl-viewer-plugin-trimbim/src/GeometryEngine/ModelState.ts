import { StateType } from "./ThreadWorkerMessages";
import { TrimbimPickPriority } from "../interfaces";

export class ModelState {
    protected readonly pickPriorityOffset = 2;
    protected readonly pickPriorityMask = 3 << this.pickPriorityOffset;

    protected state: Uint8Array;

    constructor(geometryCount: number) {
        this.state = new Uint8Array(geometryCount);
        this.state.fill(StateType.VISIBILITY);
    }

    isVisible(instanceId: number): boolean {
        return this.is(instanceId, StateType.VISIBILITY);
    }

    isSelected(instanceId: number): boolean {
        return this.is(instanceId, StateType.SELECTION);
    }

    private is(instanceId: number, stateType: StateType): boolean {
        return !!(this.state[instanceId] & stateType);
    }

    getPickPriority(instanceId: number): TrimbimPickPriority {
        return (this.state[instanceId] & this.pickPriorityMask) >> this.pickPriorityOffset;
    }

    setVisibility(visible: boolean, instanceIds: ArrayLike<number>): void {
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = visible ? mask | StateType.VISIBILITY : mask & ~StateType.VISIBILITY;
        }
    }

    resetVisibility(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] | StateType.VISIBILITY;
        }
    }

    setPickPriority(pickPriority: TrimbimPickPriority, instanceIds: ArrayLike<number>): void {
        const priorityValue = pickPriority << this.pickPriorityOffset;
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = mask & ~this.pickPriorityMask | priorityValue;
        }
    }

    resetPickPriority(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] & ~this.pickPriorityMask;
        }
    }

    setSelection(selected: boolean, instanceIds: ArrayLike<number>): void {
        for (let i = 0, l = instanceIds.length; i < l; i++) {
            const mask = this.state[instanceIds[i]];
            this.state[instanceIds[i]] = selected ? mask | StateType.SELECTION : mask & ~StateType.SELECTION;
        }
    }

    clearSelection(): void {
        for (let i = 0, l = this.state.length; i < l; i++) {
            this.state[i] = this.state[i] & ~StateType.SELECTION;
        }
    }
}
