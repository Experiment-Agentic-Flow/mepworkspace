import { TrimbimPickPriority } from "../public-interfaces.js";
export declare class ModelState {
    length: number;
    protected readonly pickPriorityMask: number;
    protected state: Uint8Array;
    protected customMaterialIds: Uint16Array;
    constructor(length: number);
    isVisible(id: number): boolean;
    isSelfVisible(id: number): boolean;
    isSelected(id: number): boolean;
    isHovered(id: number): boolean;
    private is;
    private set;
    getPickPriority(id: number): TrimbimPickPriority;
    resetVisibility(): void;
    resetSelfVisibility(): void;
    setPickPriority(id: number, pickPriority: TrimbimPickPriority): void;
    resetPickPriority(): void;
    setVisible(id: number, visible: boolean): void;
    setSelfVisible(id: number, visible: boolean): void;
    setSelected(id: number, selected: boolean): void;
    setHovered(id: number, hovered: boolean): void;
    clearSelection(): void;
    resetHovered(): void;
    resetMaterialIds(): void;
    setCustomMaterialId(id: number, materialId: number): void;
    getCustomMaterialId(id: number): number;
}
