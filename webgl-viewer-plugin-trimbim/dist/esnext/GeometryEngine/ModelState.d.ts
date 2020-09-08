import { TrimbimPickPriority } from "../interfaces";
export declare class ModelState {
    protected readonly pickPriorityOffset = 2;
    protected readonly pickPriorityMask: number;
    protected state: Uint8Array;
    constructor(geometryCount: number);
    isVisible(instanceId: number): boolean;
    isSelected(instanceId: number): boolean;
    private is;
    getPickPriority(instanceId: number): TrimbimPickPriority;
    setVisibility(visible: boolean, instanceIds: ArrayLike<number>): void;
    resetVisibility(): void;
    setPickPriority(pickPriority: TrimbimPickPriority, instanceIds: ArrayLike<number>): void;
    resetPickPriority(): void;
    setSelection(selected: boolean, instanceIds: ArrayLike<number>): void;
    clearSelection(): void;
}
