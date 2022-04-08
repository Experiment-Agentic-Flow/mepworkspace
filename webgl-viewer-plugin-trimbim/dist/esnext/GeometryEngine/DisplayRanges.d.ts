import { DisplayGroup } from "@technology/webgl-viewer/dist/esnext/Rendering/DisplayGroup";
/**
 * The DisplayRanges Range, representing a range in an array, with a payload (data) of type T.
 */
export interface Range<T> extends DisplayGroup {
    value: T;
}
/**
 * A DisplayRanges Range as a DisplayGroup serving a double purpose as a linked list node, with
 * payload data of type T.
 */
interface RangeNode<T> extends Range<T> {
    prev: RangeNode<T> | null;
    next: RangeNode<T> | null;
}
/**
 * A self-updating data structure that keeps track of ranges of a one-dimensional array of arbitrary
 * elements represented by their index and with a payload of type T representing its state.
 * As the payload is updated for individual elements, the range representation is updated and
 * reduced. When collected, the ranges are given in a minimum representation, i.e., such that no
 * neighbours can be merged.
 * The type T must be comparable using ===.
 *
 * Implementation:
 *      This implementation represents its ranges as a linked list (based on object reference),
 *      which is self-reducing. On set(), the payload of the given element is updated, and if
 *      possible merged with its neighbours. Collecting the ranges simply converts the linked list
 *      into an array referencing the same objects.
 *      Note that the same interface can easily be used with a different implementation, as
 *      performance is impacted by many factors, such as size, fragmentation and frequency of
 *      setting and collecting.
 */
export declare class DisplayRanges<T> {
    startRange: RangeNode<T>;
    /**
     * Constructs instance which corresponds to a one-dimensional array of arbitrary
     * elements and its division into ranges, with respect to a payload (value).
     * @param n The size of the array. Must be greater than 0.
     * @param startValue A payload assigned to all elements at first
     */
    constructor(n: number, startValue: T);
    /**
     * Returns the range object containing index i.
     * @param i The index of the element
     */
    private getRange;
    private static rangeNodeCache;
    private createRangeNode;
    private disposeRangeNode;
    /**
     * Updates the value of an element.
     * @param i The index of the element
     * @param value The new value of the element
     */
    set(i: number, value: T): void;
    /**
     * Collects a minimal range representation.
     * @param condition An optional condition on the value. If it is given, then only those ranges whose value fulfil this condition will be collected.
     */
    collect(condition?: (value: T) => boolean): Array<Range<T>>;
    /**
     * Checks whether all ranges have the given value.
     * @param value The value to check for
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
/**
 * Collects the ranges of the given DisplayRanges instance, maps them according to the given
 * offsets, skipping those ranges not fulfilling the given condition, and creating a map from value
 * to mapped range. If the offsets array is too small, the count is set to Infinity.
 * @param displayRanges A DisplayRanges instance
 * @param offsets Offsets to map to
 * @param condition A condition. Ranges not fulfilling this condition are not included in the result. If no condition is given, all ranges are included.
 */
export declare function getRangeMap<T>(displayRanges: DisplayRanges<T>, offsets: number[], condition?: (value: T) => boolean): Map<T, DisplayGroup[]>;
export {};
