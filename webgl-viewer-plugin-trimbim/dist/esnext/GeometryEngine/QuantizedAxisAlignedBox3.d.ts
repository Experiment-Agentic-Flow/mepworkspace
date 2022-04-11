export declare class QuantizedAxisAlignedBox3 {
    aabb: Float64Array;
    offset: number;
    constructor(aabb?: Float64Array, offset?: number);
    get MinX(): number;
    get MaxX(): number;
    get MinY(): number;
    get MaxY(): number;
    get MinZ(): number;
    get MaxZ(): number;
    copy(other: QuantizedAxisAlignedBox3): void;
    CreateMergedWith(first: QuantizedAxisAlignedBox3, second: QuantizedAxisAlignedBox3): void;
}
