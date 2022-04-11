import { Box3, Vector3 } from "three";
import { QuantizedAxisAlignedBox3TreeNode } from "./QuantizedAxisAlignedBox3TreeNode";
import { QuantizedAxisAlignedBox3 } from "./QuantizedAxisAlignedBox3";
import { FrustumHelper } from "@technology/webgl-viewer/dist/esnext/Helpers/FrustumHelper";
/// Quantized axis aligned bounding box tree
export class AxisAlignedBox3Tree {
    /// Initializes a new instance of the <see cref="QuantizedAxisAlignedBox3Tree"/> class.
    /// <param name="inputBoxes">The primitive boxes.</param>
    constructor(boundingBoxManager) {
        this.boundingBoxManager = boundingBoxManager;
        /// QSort like in-place split by pivot using X component.
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left.</param>
        /// <param name="right">The right.</param>
        /// <param name="pivotValue">The pivot value.</param>
        /// <returns>The split index, for which the split is effective.</returns>
        this.InPlaceSplitX = (() => {
            const vec3 = new Vector3();
            return (inputBoxes, left, right, pivotValue) => {
                let pivotIndex = left;
                // only larger than pivotValue are stored before the pivotIndex..
                for (let i = left; i < right; i++) {
                    const box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[i]);
                    if (box.getCenter(vec3).x > pivotValue) {
                        this.Swapnumberes(inputBoxes, i, pivotIndex);
                        pivotIndex++;
                    }
                }
                return pivotIndex;
            };
        })();
        /// QSort like in-place split by pivot using Y component.
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left.</param>
        /// <param name="right">The right.</param>
        /// <param name="pivotValue">The pivot value.</param>
        /// <returns>The split index, for which the split is effective.</returns>
        this.InPlaceSplitY = (() => {
            const vec3 = new Vector3();
            return (inputBoxes, left, right, pivotValue) => {
                let pivotIndex = left;
                // only larger than pivotValue are stored before the pivotIndex..
                for (let i = left; i < right; i++) {
                    const box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[i]);
                    if (box.getCenter(vec3).y > pivotValue) {
                        this.Swapnumberes(inputBoxes, i, pivotIndex);
                        pivotIndex++;
                    }
                }
                return pivotIndex;
            };
        })();
        /// QSort like in-place split by pivot using Z component.
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left.</param>
        /// <param name="right">The right.</param>
        /// <param name="pivotValue">The pivot value.</param>
        /// <returns>The split index, for which the split is effective.</returns>
        this.InPlaceSplitZ = (() => {
            const vec3 = new Vector3();
            return (inputBoxes, left, right, pivotValue) => {
                let pivotIndex = left;
                // only larger than pivotValue are stored before the pivotIndex..
                for (let i = left; i < right; i++) {
                    const box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[i]);
                    if (box.getCenter(vec3).z > pivotValue) {
                        this.Swapnumberes(inputBoxes, i, pivotIndex);
                        pivotIndex++;
                    }
                }
                return pivotIndex;
            };
        })();
        /// Calculates the mean the of center points in the given range.
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left.</param>
        /// <param name="right">The right.</param>
        /// <returns>Returns the mean of the center boxes in the given range.</returns>
        this.CalculateMeanOfCenterPoints = (() => {
            const vec3 = new Vector3();
            return (inputBoxes, left, right, target) => {
                let box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[left]);
                box.getCenter(target);
                for (let i = left + 1; i < right; i++) {
                    box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[i]);
                    target.add(box.getCenter(vec3));
                }
                const numIndices = right - left;
                return target.divideScalar(numIndices);
            };
        })();
        /// Quantizes the specified axis aligned bounding box.
        /// <param name="aabb">The axis aligned box.</param>
        /// <returns>
        /// The quantized axis aligned bounding box.
        /// </returns>
        this.Quantize = (() => {
            const minClampedPoint = new Vector3();
            const maxClampedPoint = new Vector3();
            return (aabb, target) => {
                minClampedPoint.subVectors(aabb.min, this.boundingBoxManager.modelBoundingBox.min);
                maxClampedPoint.subVectors(aabb.max, this.boundingBoxManager.modelBoundingBox.min);
                target.aabb[target.offset] = minClampedPoint.x;
                target.aabb[target.offset + 1] = maxClampedPoint.x;
                target.aabb[target.offset + 2] = minClampedPoint.y;
                target.aabb[target.offset + 3] = maxClampedPoint.y;
                target.aabb[target.offset + 4] = minClampedPoint.z;
                target.aabb[target.offset + 5] = maxClampedPoint.z;
            };
        })();
        /// Builds the sub tree.
        /// <param name="outputIndex">The next (free) index.</param>
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left index.</param>
        /// <param name="right">The right index.</param>
        /// <param name="subTreeBoundingBox">The calculated sub tree bounding box.</param>
        /// <returns>
        /// Returns the count of nodes in the subtree (both data (leaf) and branch nodes).
        /// </returns>
        this.BuildSubTree = (() => {
            return (treeDepth, outputIndex, inputBoxes, left, right, subTreeBoundingBox) => {
                if (right - left === 1) {
                    // if only one then it's data (leaf) node.
                    const box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[left]);
                    this.Quantize(box, subTreeBoundingBox);
                    this.CreateDataNode(outputIndex, subTreeBoundingBox, inputBoxes[left]);
                    return 1;
                }
                if (right - left === 2) {
                    // create one branch node and two data (leaf) nodes.
                    const quantizedAabb1 = this.quantizedAabbTreeNodes[outputIndex + 1].GetQuantizedAabb();
                    let box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[left]);
                    this.Quantize(box, quantizedAabb1);
                    this.setAsDataNode(outputIndex + 1, inputBoxes[left]);
                    const quantizedAabb2 = this.quantizedAabbTreeNodes[outputIndex + 2].GetQuantizedAabb();
                    box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[left + 1]);
                    this.Quantize(box, quantizedAabb2);
                    this.setAsDataNode(outputIndex + 2, inputBoxes[left + 1]);
                    subTreeBoundingBox.CreateMergedWith(quantizedAabb1, quantizedAabb2);
                    this.CreateBranchNode(outputIndex, subTreeBoundingBox, 3);
                    return 3;
                }
                const splitIndex = this.SplitByOneAxis(inputBoxes, left, right);
                const leftWidth = this.BuildSubTree(treeDepth + 1, outputIndex + 1, inputBoxes, left, splitIndex, this.leftBoundingBoxes[treeDepth]);
                const rightWidth = this.BuildSubTree(treeDepth + 1, outputIndex + leftWidth + 1, inputBoxes, splitIndex, right, this.rightBoundingBoxes[treeDepth]);
                subTreeBoundingBox.CreateMergedWith(this.leftBoundingBoxes[treeDepth], this.rightBoundingBoxes[treeDepth]);
                const branchWidth = leftWidth + rightWidth + 1;
                this.CreateBranchNode(outputIndex, subTreeBoundingBox, branchWidth);
                return branchWidth;
            };
        })();
        /// Splits the input primitives by one axis.
        /// Variance is used to detect which axis to split by,
        /// The mean (average) center point by that axis is used as pivot to split.
        /// Always: right > left.
        /// <param name="inputBoxes">The primitive boxes.</param>
        /// <param name="left">The left index.</param>
        /// <param name="right">The right index.</param>
        /// <returns>Returns the index where the split was done.</returns>
        this.SplitByOneAxis = (() => {
            const varianceSum = new Vector3();
            const delta = new Vector3();
            const meanOfCenterPoints = new Vector3();
            return (inputBoxes, left, right) => {
                this.CalculateMeanOfCenterPoints(inputBoxes, left, right, meanOfCenterPoints);
                varianceSum.set(0, 0, 0);
                for (let i = left; i < right; i++) {
                    const box = this.boundingBoxManager.getTransformedBoundingBox(inputBoxes[i]);
                    box.getCenter(delta).sub(meanOfCenterPoints);
                    const deltaSquared = delta.multiply(delta);
                    varianceSum.add(deltaSquared);
                }
                // split by axis with largest variance.
                let splitIndex;
                if (varianceSum.x > varianceSum.y) {
                    if (varianceSum.x > varianceSum.z) {
                        // Y is not largest.
                        splitIndex = this.InPlaceSplitX(inputBoxes, left, right, meanOfCenterPoints.x);
                    }
                    else {
                        splitIndex = this.InPlaceSplitZ(inputBoxes, left, right, meanOfCenterPoints.z);
                    }
                }
                else if (varianceSum.y > varianceSum.z) {
                    splitIndex = this.InPlaceSplitY(inputBoxes, left, right, meanOfCenterPoints.y);
                }
                else {
                    splitIndex = this.InPlaceSplitZ(inputBoxes, left, right, meanOfCenterPoints.z);
                }
                const numIndices = right - left;
                const rangeBalancedIndices = numIndices / 3;
                if (splitIndex <= left + rangeBalancedIndices) {
                    // if split index is too close to left, use middle position.
                    splitIndex = (left + right) / 2;
                }
                else if (splitIndex >= right - 1 - rangeBalancedIndices) {
                    // if split index is too close to right, use middle position.
                    splitIndex = (left + right) / 2;
                }
                return Math.round(splitIndex);
            };
        })();
        const inputBoxes = new Uint32Array(boundingBoxManager.length);
        for (let i = 0; i < inputBoxes.length; i++)
            inputBoxes[i] = i;
        const nodeCount = inputBoxes.length * 2 - 1;
        this.quantizedAabbTreeNodes = [];
        const buffer = new Float64Array(nodeCount * 6);
        for (let i = 0; i < nodeCount; i++) {
            this.quantizedAabbTreeNodes.push(new QuantizedAxisAlignedBox3TreeNode(buffer, i * 6));
        }
        const subTreeBoundingBox = new QuantizedAxisAlignedBox3();
        this.leftBoundingBoxes = [];
        this.rightBoundingBoxes = [];
        for (let i = 0; i < 32; i++) {
            this.leftBoundingBoxes.push(new QuantizedAxisAlignedBox3());
            this.rightBoundingBoxes.push(new QuantizedAxisAlignedBox3());
        }
        this.BuildSubTree(0, 0, inputBoxes, 0, inputBoxes.length, subTreeBoundingBox);
    }
    /// Gets the total count of data (leaf) nodes.
    DataNodeCount() {
        return (this.quantizedAabbTreeNodes.length + 1) / 2;
    }
    /// Query items inside the given box.
    /// <param name="box">The box.</param>
    /// <returns>Results the list of entities that are possible inside the given box.</returns>
    BoxQuery(box) {
        const collidedResults = [];
        const quantizedAabb = new QuantizedAxisAlignedBox3();
        this.Quantize(box, quantizedAabb);
        let currentIndex = 0;
        while (currentIndex < this.quantizedAabbTreeNodes.length) {
            const overlaps = this.TestQuantizedBoxOverlap(currentIndex, quantizedAabb);
            const isDataNode = this.IsDataNode(currentIndex);
            if (isDataNode && overlaps) {
                // is overlapped data (leaf) node
                collidedResults.push(this.GetNodeDataValue(currentIndex));
                currentIndex++;
            }
            else if (isDataNode || overlaps) {
                // is data (leaf) node or overlapping branch node.
                currentIndex++;
            }
            else {
                // branch node does not overlap -> skip
                currentIndex += this.GetBranchNodeWidth(currentIndex);
            }
        }
        return collidedResults;
    }
    QueryRay(ray, clipPlanes) {
        const intersect = (box) => ray.intersectsBox(box);
        const visible = clipPlanes && clipPlanes.length > 0 ?
            (box) => FrustumHelper.planesIntersectBox(clipPlanes, box) : () => true;
        return this.Query(intersect, () => false, visible);
    }
    QueryFrustum(frustum, clipPlanes, containedOnly) {
        const planes = [...frustum.planes];
        if (clipPlanes)
            planes.push(...clipPlanes);
        const intersect = (box) => FrustumHelper.planesIntersectBox(planes, box);
        const contain = (box) => FrustumHelper.planesContainBox(planes, box);
        return this.Query(intersect, contain, () => true, containedOnly);
    }
    Query(intersectBox, containBox, visibleBox, excludeIntersected = false) {
        const collidedResults = [];
        let curIndex = 0;
        const numNodes = this.quantizedAabbTreeNodes.length;
        while (curIndex < numNodes) {
            const bound = this.GetAabb(curIndex);
            const isDataNode = this.IsDataNode(curIndex);
            const contains = containBox(bound);
            const intersects = contains || intersectBox(bound);
            if (isDataNode && intersects && visibleBox(bound)) {
                // is overlapped data (leaf) node
                if (!excludeIntersected) {
                    collidedResults.push(this.GetNodeDataValue(curIndex));
                }
                else {
                    if (contains) { // if excludeIntersected is true only push boxes fully contained inside frustum
                        collidedResults.push(this.GetNodeDataValue(curIndex));
                    }
                }
            }
            if (intersects || isDataNode) {
                // is data (leaf) node or overlapping branch node.
                curIndex++;
                if (contains && !isDataNode) {
                    // contain whole branch -> add all data nodes
                    const endIndex = curIndex + this.GetBranchNodeWidth(curIndex);
                    for (; curIndex < endIndex; curIndex++) {
                        if (this.IsDataNode(curIndex) && visibleBox(bound))
                            if (!excludeIntersected) {
                                collidedResults.push(this.GetNodeDataValue(curIndex));
                            }
                            else {
                                if (contains) { // if excludeIntersected is true only push boxes fully contained inside frustum
                                    collidedResults.push(this.GetNodeDataValue(curIndex));
                                }
                            }
                    }
                }
            }
            else {
                // branch node does not overlap -> skip
                curIndex += this.GetBranchNodeWidth(curIndex);
            }
        }
        return collidedResults;
    }
    /// Swaps the boxes.
    /// <param name="inputBoxes">The primitive boxes.</param>
    /// <param name="itemA">The itemA.</param>
    /// <param name="itemB">Index of the store.</param>
    Swapnumberes(inputBoxes, itemA, itemB) {
        const tmp = inputBoxes[itemA];
        inputBoxes[itemA] = inputBoxes[itemB];
        inputBoxes[itemB] = tmp;
    }
    /// Tests if the quantized box overlap.
    /// <param name="nodeIndex">Index of the node.</param>
    /// <param name="quantizedAabb">The quantized axis aligned bounding box to compare to.</param>
    /// <returns>
    /// Returns true, if the quantized boxes do overlap.
    /// </returns>
    TestQuantizedBoxOverlap(nodeIndex, quantizedAabb) {
        return this.quantizedAabbTreeNodes[nodeIndex].TestQuantizedBoxOverlap(quantizedAabb);
    }
    /// Determines whether the specified nodeIndex is data (leaf) node.
    /// <param name="nodeIndex">The nodeIndex.</param>
    /// <returns>
    ///   <c>true</c> if the specified nodeIndex is data node; otherwise, <c>false</c>.
    /// </returns>
    IsDataNode(nodeIndex) {
        return this.quantizedAabbTreeNodes[nodeIndex].IsDataNode();
    }
    /// Gets the axis aligned bounding box.
    /// <param name="nodeIndex">Index of the node.</param>
    /// <returns>the axis aligned bounding box</returns>
    GetAabb(nodeIndex) {
        const quantizedAabb = this.quantizedAabbTreeNodes[nodeIndex].GetQuantizedAabb();
        return this.Unquantize(quantizedAabb);
    }
    /// Creates the data (leaf) node.
    /// <param name="nodeIndex">Index of the node.</param>
    /// <param name="quantizedAabb">The quantized axis aligned bounding box.</param>
    /// <param name="dataValue">The dataValue.</param>
    CreateDataNode(nodeIndex, quantizedAabb, dataValue) {
        this.quantizedAabbTreeNodes[nodeIndex].SetAsDataValue(dataValue, quantizedAabb);
    }
    setAsDataNode(nodeIndex, dataValue) {
        this.quantizedAabbTreeNodes[nodeIndex].SetDataValue(dataValue);
    }
    /// Creates the branch node.
    /// <param name="nodeIndex">Index of the node.</param>
    /// <param name="quantizedAabb">The quantized axis aligned bounding box.</param>
    /// <param name="width">The width (count of subnodes) of the branch.</param>
    CreateBranchNode(nodeIndex, quantizedAabb, width) {
        this.quantizedAabbTreeNodes[nodeIndex].SetAsBranch(width, quantizedAabb);
    }
    /// Gets the value from a data node.
    /// <param name="nodeIndex">Index of the node.</param>
    /// <returns>The data value for the node.</returns>
    GetNodeDataValue(nodeIndex) {
        return this.quantizedAabbTreeNodes[nodeIndex].GetDataNodeValue();
    }
    /// Gets the width of the branch node (count of subnodes).
    /// <param name="nodeIndex">Index of the node.</param>
    /// <returns>The width for the node (nodeCount of nodes in the subtree)</returns>
    GetBranchNodeWidth(nodeIndex) {
        return this.quantizedAabbTreeNodes[nodeIndex].GetBranchNodeWidth();
    }
    /// Inverse quantizes the specified value.
    /// <param name="value">The quantized value.</param>
    /// <returns>Returns the unquantized value.</returns>
    Unquantize(value) {
        const globalAabb = this.boundingBoxManager.modelBoundingBox;
        const min = new Vector3(value.MinX + globalAabb.min.x, value.MinY + globalAabb.min.y, value.MinZ + globalAabb.min.z);
        const max = new Vector3(value.MaxX + globalAabb.min.x, value.MaxY + globalAabb.min.y, value.MaxZ + globalAabb.min.z);
        // const center = new Vector3().addVectors(max, min).divideScalar(2.0);
        // const extent = new Vector3().subVectors(, min).divideScalar(2.0);
        return new Box3(min, max);
    }
}
//# sourceMappingURL=AxisAlignedBox3Tree.js.map