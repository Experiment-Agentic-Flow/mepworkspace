import { CubeTileQuadtreeNode } from "./CubeTileQuadtreeNode.js";
export declare class LruManager {
    private elements;
    private numTiles;
    private limit;
    private first;
    private last;
    private items;
    get size(): number;
    get numberOfTiles(): number;
    get tileLimit(): number;
    set tileLimit(value: number);
    constructor(limit: number);
    touch(node: CubeTileQuadtreeNode): void;
    freeMemory(): void;
    private disposeDescendants;
    private remove;
}
