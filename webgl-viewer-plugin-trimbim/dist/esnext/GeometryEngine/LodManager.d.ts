export declare class LodManager {
    private _isMobile;
    private lodObjectSizes;
    constructor();
    isMobile(): boolean;
    getLevelsCount(): number;
    getMinObjectSize(lodLevel: number): number;
    getLevel(distance: number): number;
    getClusterSize(worldSize: number): number;
    getAlignmentClusterSize(): number;
}
