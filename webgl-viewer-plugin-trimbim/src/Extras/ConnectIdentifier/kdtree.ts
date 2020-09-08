// This is an adaptation of the KD-tree implementation in rosetta code
// https://rosettacode.org/wiki/K-d_tree

/**
 * Class implementing KDTree, spatial indexing of points of n-dimensions.
 */
export class KDTree {
    /** Constant value for marking up indices that are unused / invalid */
    private static UNUSED_NODE = 0xFFFFFFFF;

    /**
     * This is the indirection from the nodeIndex to the ValueIndex.
     * Values can be queried from _values with this index.
     */
    private _valueIndex: Uint32Array;

    /** This is the indirection from the nodeIndex to the left nodeIndex. */
    private _lefts: Uint32Array;

    /** This is the indirection from the nodeIndex to the right nodeIndex. */
    private _rights: Uint32Array;

    /** This contains the input values as an linear array, each element having dimension-count of items. */
    private _values: Float64Array;

    /** This is the index to the root node, defaults to KDTree.UNUSED_NODE (invalid). */
    private _rootNodeIndex = KDTree.UNUSED_NODE;

    /** This is the dimension for the three, eg. for Vector3 this is 3. */
    private _dimension = 0;

    /**
     * Constructs an instance of KDTree.
     * @param inputValues input values, each element having dimension count of doubles.
     * @param dimension the dimension of the tree
     */
    constructor(inputValues: Float64Array | number[], dimension: number) {
        if (inputValues.length === 0) {
            throw new Error("No inputValues");
        }

        if (inputValues.length % dimension !== 0) {
            throw new Error(
                `Invalid amount of points ${inputValues.length} with dimension ${dimension}`
            );
        }

        this._dimension = dimension;
        const inputValueCount = Math.floor(inputValues.length / dimension);
        this._valueIndex = new Uint32Array(inputValueCount);
        this._lefts = new Uint32Array(inputValueCount);
        this._rights = new Uint32Array(inputValueCount);
        if (inputValues instanceof Float64Array) {
            this._values = inputValues;
        } else {
            this._values = new Float64Array(inputValues);
        }

        for (let i = 0; i < inputValueCount; ++i) {
            this._valueIndex[i] = i;
        }

        this._rootNodeIndex = this.buildSubTree(0, this._valueIndex.length, 0);
    }

    private static randomNextInteger(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    private static swap(array: Uint32Array, index1: number, index2: number): void {
        if (index1 === index2) {
            return;
        }
        const temp = array[index1];
        array[index1] = array[index2];
        array[index2] = temp;
    }

    private static quickSelectPartition(
        valueIndex: Uint32Array,
        values: Float64Array,
        dimension: number,
        level: number,
        startIndex: number,
        endIndex: number,
        pivotIndex: number
    ): number {
        const pivotValue = values[valueIndex[pivotIndex] * dimension + level];

        // Move pivot to end.
        KDTree.swap(valueIndex, pivotIndex, endIndex);
        for (let i = startIndex; i < endIndex; i++) {
            if (values[valueIndex[i] * dimension + level] > pivotValue) {
                continue;
            }
            // Move smaller to start.
            KDTree.swap(valueIndex, i, startIndex);
            // Move start one index forward.
            startIndex++;
        }

        KDTree.swap(valueIndex, endIndex, startIndex);
        return startIndex;
    }

    private static quickSelectMiddle(
        valueIndex: Uint32Array,
        values: Float64Array,
        dimension: number,
        level: number,
        offset: number,
        length: number
    ): number {
        const middle = Math.floor(length / 2);
        const count = offset + middle;
        let endIndex = offset + length - 1;
        let pivotIndex = count;

        while (endIndex > offset) {
            pivotIndex = KDTree.quickSelectPartition(
                valueIndex,
                values,
                dimension,
                level,
                offset,
                endIndex,
                pivotIndex
            );
            if (pivotIndex === count) {
                break;
            }
            if (pivotIndex > count) {
                endIndex = pivotIndex - 1;
            } else {
                offset = pivotIndex + 1;
            }

            pivotIndex = KDTree.randomNextInteger(offset, endIndex);
        }
        return middle;
    }

    /**
     * Builds the sub tree part.
     * @param offset the offset for this subtree.
     * @param length the length of the subtree.
     * @param level the level or recursion / tree.
     * @returns node index.
     */
    private buildSubTree(offset: number, length: number, level: number): number {
        if (length === 0) {
            return KDTree.UNUSED_NODE; // no data, no childs.
        }

        if (length === 1) {
            this._lefts[offset] = KDTree.UNUSED_NODE;
            this._rights[offset] = KDTree.UNUSED_NODE;
            return offset; // this is leaf node
        }

        // else - length > 1, this is branch node (i.e. has child)
        const middle = KDTree.quickSelectMiddle(
            this._valueIndex,
            this._values,
            this._dimension,
            level,
            offset,
            length
        );
        const leftOffset = offset;
        const leftLength = middle;
        const rightOffset = offset + middle + 1;
        const rightLength = length - middle - 1;
        this._lefts[offset + middle] = this.buildSubTree(
            leftOffset,
            leftLength,
            (level + 1) % this._dimension
        );
        this._rights[offset + middle] = this.buildSubTree(
            rightOffset,
            rightLength,
            (level + 1) % this._dimension
        );
        return offset + middle;
    }

    public nearest(targetPoint: number[]): number {
        if (!this._valueIndex || this._valueIndex.length === 0) {
            return KDTree.UNUSED_NODE;
        }
        if (targetPoint.length !== this._dimension) {
            return KDTree.UNUSED_NODE;
        }

        const level = 0;
        const bestDistance = [Number.MAX_VALUE];        // ref
        const bestNodeIndex = [this._rootNodeIndex];    // ref

        this.nearestFromSubTree(
            targetPoint,
            this._rootNodeIndex,
            level,
            bestNodeIndex,  // ref
            bestDistance    // ref
        );
        return this._valueIndex[bestNodeIndex[0]];
    }

    public neighbours(targetPoint: number[], epsilon: number): number[] {
        if (!this._valueIndex || this._valueIndex.length === 0) {
            return [];
        }

        if (targetPoint.length != this._dimension) {
            return [];
        }

        const level = 0;
        const result: number[] = [];
        this.neighboursFromSubTree(
            targetPoint,
            this._rootNodeIndex,
            level,
            epsilon * epsilon,
            result
        );
        return result;
    }

    private nearestFromSubTree(
        targetPoint: number[],
        nodeIndex: number,
        level: number,
        bestNodeIndex: number[],
        bestDistance: number[]
    ): void {
        if (nodeIndex === KDTree.UNUSED_NODE) {
            return;
        }

        const d = this.distanceSquaredTo(nodeIndex, targetPoint);
        if (d < bestDistance[0]) {
            bestNodeIndex[0] = nodeIndex;
            bestDistance[0] = d;
        }

        const dx = this.signedDistanceTo(nodeIndex, targetPoint, level);
        let section: number;
        let other: number;

        // select which branch makes most sense to check first.
        if (dx > 0) {
            section = this._lefts[nodeIndex];
            other = this._rights[nodeIndex];
        } else {
            section = this._rights[nodeIndex];
            other = this._lefts[nodeIndex];
        }

        this.nearestFromSubTree(
            targetPoint,
            section,
            (level + 1) % this._dimension,
            bestNodeIndex,
            bestDistance
        );
        if (dx * dx < bestDistance[0]) {
            this.nearestFromSubTree(
                targetPoint,
                other,
                (level + 1) % this._dimension,
                bestNodeIndex,
                bestDistance
            );
        }
    }

    private neighboursFromSubTree(
        targetPoint: number[],
        nodeIndex: number,
        level: number,
        epsilonSquared: number,
        result: number[]
    ): void {
        if (nodeIndex === KDTree.UNUSED_NODE) {
            return;
        }
        const d = this.distanceSquaredTo(nodeIndex, targetPoint);
        if (d < epsilonSquared) {
            result[result.length] = this._valueIndex[nodeIndex];
        }

        const dx = this.signedDistanceTo(nodeIndex, targetPoint, level);
        let section: number;
        let other: number;

        // select which branch makes most sense to check first.
        if (dx > 0) {
            section = this._lefts[nodeIndex];
            other = this._rights[nodeIndex];
        } else {
            section = this._rights[nodeIndex];
            other = this._lefts[nodeIndex];
        }

        this.neighboursFromSubTree(
            targetPoint,
            section,
            (level + 1) % this._dimension,
            epsilonSquared,
            result
        );
        if (dx * dx <= epsilonSquared) {
            this.neighboursFromSubTree(
                targetPoint,
                other,
                (level + 1) % this._dimension,
                epsilonSquared,
                result
            );
        }
    }

    private distanceSquaredTo(nodeIndex: number, targetPoint: number[]): number {
        const inputIndex = this._valueIndex[nodeIndex];
        let d = 0;
        const offset = inputIndex * this._dimension;

        for (let i = 0; i < this._dimension; ++i) {
            const delta = this._values[offset + i] - targetPoint[i];
            d += delta * delta;
        }
        return d;
    }

    private signedDistanceTo(
        nodeIndex: number,
        searchPoint: number[],
        level: number
    ): number {
        const inputIndex = this._valueIndex[nodeIndex];
        return (
            this._values[inputIndex * this._dimension + level] - searchPoint[level]
        );
    }

    public verify(): boolean {
        if (!this._valueIndex || this._valueIndex.length === 0) {
            return true;
        }
        return this.verifySubTree(this._rootNodeIndex, 0);
    }

    public count(): number {
        if (!this._valueIndex || this._valueIndex.length === 0) {
            return 0;
        }
        const nodeIndex = this._rootNodeIndex;
        return this.countSubTree(nodeIndex);
    }

    private countSubTree(nodeIndex: number): number {
        let subCount = 1; // this is a valid node, include it

        // Count left node
        if (this._lefts[nodeIndex] !== KDTree.UNUSED_NODE) {
            subCount += this.countSubTree(this._lefts[nodeIndex]);
        }
        // Count right node
        if (this._rights[nodeIndex] !== KDTree.UNUSED_NODE) {
            subCount += this.countSubTree(this._rights[nodeIndex]);
        }
        return subCount;
    }

    private verifySubTree(nodeIndex: number, level: number): boolean {
        const value = this._values[this._valueIndex[nodeIndex] * this._dimension + level];

        const leftIndex = this._lefts[nodeIndex];
        if (leftIndex !== KDTree.UNUSED_NODE) {
            if (this._values[this._valueIndex[leftIndex] * this._dimension + level] > value) {
                return false;
            }
            if (this.verifySubTree(leftIndex, (level + 1) % this._dimension) === false) {
                return false;
            }
        }

        const rightIndex = this._rights[nodeIndex];
        if (rightIndex !== KDTree.UNUSED_NODE) {
            if (this._values[this._valueIndex[rightIndex] * this._dimension + level] < value) {
                return false;
            }
            if (this.verifySubTree(rightIndex, (level + 1) % this._dimension) === false) {
                return false;
            }
        }
        return true;
    }
}
