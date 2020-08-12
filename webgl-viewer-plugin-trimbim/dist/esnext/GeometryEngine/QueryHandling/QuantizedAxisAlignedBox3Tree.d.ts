import { Ray, Box3, Plane, Frustum } from "../ThreeMath";
export declare class InputBox {
    index: number;
    Data: number;
    constructor(index: number, Data: number);
}
export declare class QuantizedAxisAlignedBox3Tree {
    private boundingBoxes;
    globalAabb: Box3;
    private quantizedAabbTreeNodes;
    private leftBoundingBoxes;
    private rightBoundingBoxes;
    constructor(boundingBoxes: Float64Array, inputBoxes: InputBox[]);
    DataNodeCount(): number;
    BoxQuery(box: Box3): number[];
    QueryRay(ray: Ray, clipPlanes: Plane[]): number[];
    QueryFrustum(frustum: Frustum, clipPlanes: Plane[]): number[];
    private Query;
    CalculateAverageNodeDepth(): number;
    private getBox3FromArray;
    private InPlaceSplitX;
    private InPlaceSplitY;
    private InPlaceSplitZ;
    private CalculateMeanOfCenterPoints;
    private MergeBoxes;
    private SwapInputBoxes;
    private TestQuantizedBoxOverlap;
    private IsDataNode;
    GetAabb(nodeIndex: number): Box3;
    private CreateDataNode;
    private setAsDataNode;
    private CreateBranchNode;
    private GetNodeDataValue;
    private GetBranchNodeWidth;
    private Quantize;
    private Unquantize;
    private BuildSubTree;
    SplitByOneAxis: (inputBoxes: InputBox[], left: number, right: number) => number;
}
