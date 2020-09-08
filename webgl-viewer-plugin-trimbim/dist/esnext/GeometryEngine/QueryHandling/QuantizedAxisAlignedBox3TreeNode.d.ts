import { QuantizedAxisAlignedBox3 } from "./QuantizedAxisAlignedBox3";
export declare class QuantizedAxisAlignedBox3TreeNode {
    private view;
    constructor(array: Float64Array, offset: number);
    private quantizedAabb;
    private widthOrValue;
    IsDataNode(): boolean;
    GetQuantizedAabb(): QuantizedAxisAlignedBox3;
    GetBranchNodeWidth(): number;
    GetDataNodeValue(): number;
    SetAsBranch(width: number, aabb: QuantizedAxisAlignedBox3): void;
    SetBranch(width: number): void;
    SetAsDataValue(dataValue: number, aabb: QuantizedAxisAlignedBox3): void;
    SetDataValue(dataValue: number): void;
    TestQuantizedBoxOverlap(aabb: QuantizedAxisAlignedBox3): boolean;
}
