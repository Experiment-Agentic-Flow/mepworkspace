import { DisplayGroup, TypedRanges } from "../Rendering/DisplayGroup.js";
/**
 * The DisplayRanges RangeNode<T>, representing a range in an array, with a payload (data) of type T.
 */
export interface Range<T> extends DisplayGroup {
    value: T;
}
export declare class DisplayRanges<T> {
    private rangeData;
    private values;
    private totalCount;
    constructor(count: number, initialValue: T);
    /**
     * Sets a value at a specific index, updating ranges efficiently
     * @param index The index to set
     * @param value The value to set at the index
     */
    set(index: number, value: T): void;
    /**
     * Expands the structure to include the specified index if needed
     * @param index The index to expand to
     */
    private expandToIndex;
    /**
     * Finds the index of the range that contains the given index
     * @param index The index to find
     * @returns The range index
     */
    private findRangeIndex;
    /**
     * Collects all ranges that match the optional condition
     * @param condition Optional filter function
     * @returns Array of range objects
     */
    collect(condition?: (value: T) => boolean): Array<Range<T>>;
    /**
     * Counts the number of ranges that match the optional condition
     * @param condition Optional filter function
     * @returns Number of matching ranges
     */
    count(condition?: (value: T) => boolean): number;
    /**
     * Checks if all ranges have the specified value
     * @param value The value to check
     * @returns True if all ranges have this value
     */
    all(value: T): boolean;
}
/**
 * Collects the ranges of the given DisplayRanges instance and maps them according to the given
 * offsets, skipping those ranges not fulfilling the given condition. If the offsets array is too
 * small, the count is set to Infinity.
 * @param displayRanges A DisplayRanges instance
 * @param offsets Offsets to map to
 * @param condition A condition. Ranges not fulfilling this condition are not included in the result. If no condition is given, all ranges are included.
 */
export declare function getRanges<T>(displayRanges: DisplayRanges<T>, offsets: number[], condition?: (value: T) => boolean): DisplayGroup[];
export declare const getRangesTyped: <T>(displayRanges: DisplayRanges<T>, offsets: number[], condition?: (value: T) => boolean, fn?: (i: number, value: T) => void) => TypedRanges;
/**
 * Finds the complement of the given ranges, in the interval [0, Inf[
 * @param ranges The ranges whose complement is desired
 * @param fn A callback function to be executed for each range in the complement
 */
export declare const invertRanges: (ranges: TypedRanges, fn: (start: number, count: number) => void) => void;
