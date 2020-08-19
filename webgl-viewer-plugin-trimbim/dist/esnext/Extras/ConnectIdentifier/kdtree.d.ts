/**
 * Class implementing KDTree, spatial indexing of points of n-dimensions.
 */
export declare class KDTree {
    /** Constant value for marking up indices that are unused / invalid */
    private static UNUSED_NODE;
    /**
     * This is the indirection from the nodeIndex to the ValueIndex.
     * Values can be queried from _values with this index.
     */
    private _valueIndex;
    /** This is the indirection from the nodeIndex to the left nodeIndex. */
    private _lefts;
    /** This is the indirection from the nodeIndex to the right nodeIndex. */
    private _rights;
    /** This contains the input values as an linear array, each element having dimension-count of items. */
    private _values;
    /** This is the index to the root node, defaults to KDTree.UNUSED_NODE (invalid). */
    private _rootNodeIndex;
    /** This is the dimension for the three, eg. for Vector3 this is 3. */
    private _dimension;
    /**
     * Constructs an instance of KDTree.
     * @param inputValues input values, each element having dimension count of doubles.
     * @param dimension the dimension of the tree
     */
    constructor(inputValues: Float64Array | number[], dimension: number);
    private static randomNextInteger;
    private static swap;
    private static quickSelectPartition;
    private static quickSelectMiddle;
    /**
     * Builds the sub tree part.
     * @param offset the offset for this subtree.
     * @param length the length of the subtree.
     * @param level the level or recursion / tree.
     * @returns node index.
     */
    private buildSubTree;
    nearest(targetPoint: number[]): number;
    neighbours(targetPoint: number[], epsilon: number): number[];
    private nearestFromSubTree;
    private neighboursFromSubTree;
    private distanceSquaredTo;
    private signedDistanceTo;
    verify(): boolean;
    count(): number;
    private countSubTree;
    private verifySubTree;
}
