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
    prev: RangeNode<T>|null;
    next: RangeNode<T>|null;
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
export class DisplayRanges<T> {
    startRange: RangeNode<T>;

    /**
     * Constructs instance which corresponds to a one-dimensional array of arbitrary
     * elements and its division into ranges, with respect to a payload (value).
     * @param n The size of the array. Must be greater than 0.
     * @param startValue A payload assigned to all elements at first
     */
    constructor(n: number, startValue: T) {
        this.startRange = {start: 0, count: n, prev: null, next: null, value: startValue} as RangeNode<T>;
    }

    /**
     * Returns the range object containing index i.
     * @param i The index of the element
     */
    private getRange(i: number): RangeNode<T> {
        let range = this.startRange;
        while (true) {
            if (range === null || range.start <= i && i < range.start + range.count) return range;
            range = range.next;
        }
    }

    private static rangeNodeCache: Array<RangeNode<any>> = [];

    private createRangeNode(start: number, count: number, value: T): RangeNode<T> {
        if (!DisplayRanges.rangeNodeCache.length) {
            return {start: start, count: count, prev: null, next: null, value: value} as RangeNode<T>;
        }
        else {
            const node = DisplayRanges.rangeNodeCache.pop();
            node.start = start;
            node.count = count;
            node.value = value;
            return node;
        }
    }

    private disposeRangeNode(node: RangeNode<T>): void {
        if (!node) return;

        node.next = null;
        node.prev = null;
        DisplayRanges.rangeNodeCache.push(node);
    }


    /**
     * Updates the value of an element.
     * @param i The index of the element
     * @param value The new value of the element
     */
    set(i: number, value: T): void {
        const r = this.getRange(i);
        if (r.value === value) return;

        // Split r up in 3 ranges:
        const r0 = this.createRangeNode(r.start, i - r.start, r.value);
        const r1 = this.createRangeNode(i,       1,           value);
        const r2 = this.createRangeNode(i+1,r.count - r0.count - 1, r.value);

        // Insert r0 in the linked list, left of r:
        if (r.prev) {
            r.prev.next = r0;
            r0.prev = r.prev;
        } else {
            this.startRange = r0;
        }

        // Insert r2 in the linked list, right of r:
        if (r.next) {
            r.next.prev = r2;
            r2.next = r.next;
        }

        this.disposeRangeNode(r);

        // Insert r1 in the linked list, between r0 and r2:
        r0.next = r1;
        r1.prev = r0;
        r1.next = r2;
        r2.prev = r1;

        // If r0 is empty, remove it:
        if (!r0.count) {
            if (r0.prev) r0.prev.next = r1;
            else this.startRange = r1;
            r1.prev = r0.prev;
            this.disposeRangeNode(r0);
        }

        // If r2 is empty, remove it:
        if (!r2.count) {
            if (r2.next) r2.next.prev = r1;
            r1.next = r2.next;
            this.disposeRangeNode(r2);
        }

        // Merge neighbours with the same value:
        if (r1.prev && r1.prev.value === r1.value) {
            r1.count = r1.prev.count + r1.count;
            r1.start = r1.prev.start;
            const prev = r1.prev.prev;
            this.disposeRangeNode(r1.prev);
            r1.prev = prev;
            if (r1.prev) r1.prev.next = r1;
            else this.startRange = r1;
        }
        if (r1.next && r1.next.value === r1.value) {
            r1.count = r1.next.count + r1.count;
            const next = r1.next.next;
            this.disposeRangeNode(r1.next);
            r1.next = next;
            if (r1.next) r1.next.prev = r1;
        }
    }

    /**
     * Collects a minimal range representation.
     * @param condition An optional condition on the value. If it is given, then only those ranges whose value fulfil this condition will be collected.
     */
    collect(condition?: (value: T) => boolean): Array<Range<T>> {
        const res = [];
        let range: RangeNode<T>|null = this.startRange;
        while (true) {
            if (range === null) break;
            if (!condition || condition(range.value)) res.push(range);
            range = range.next;
        }
        return res;
    }

    /**
     * Checks whether all ranges have the given value.
     * @param value The value to check for
     */
    all(value: T): boolean {
        return this.startRange.next === null && this.startRange.value === value;
    }

}



// Helpers:

/**
 * Maps the given range according to the given offsets. If the offsets array is too small, the count
 * is set to Infinity.
 * @param range A range
 * @param offsets An offset array
 */
function mapRange(range: DisplayGroup, offsets: number[]): DisplayGroup {
    const last = range.start + range.count === offsets.length;
    const start = offsets[range.start];
    const count = last ? Infinity : offsets[range.start + range.count] - start;
    return { start, count } as DisplayGroup;
}

/**
 * Collects the ranges of the given DisplayRanges instance and maps them according to the given
 * offsets, skipping those ranges not fulfilling the given condition. If the offsets array is too
 * small, the count is set to Infinity.
 * @param displayRanges A DisplayRanges instance
 * @param offsets Offsets to map to
 * @param condition A condition. Ranges not fulfilling this condition are not included in the result. If no condition is given, all ranges are included.
 */
export function getRanges<T>(displayRanges: DisplayRanges<T>, offsets: number[], condition?: (value: T) => boolean): DisplayGroup[] {
    return displayRanges.collect(condition).map(r => mapRange(r, offsets));
}

/**
 * Collects the ranges of the given DisplayRanges instance, maps them according to the given
 * offsets, skipping those ranges not fulfilling the given condition, and creating a map from value
 * to mapped range. If the offsets array is too small, the count is set to Infinity.
 * @param displayRanges A DisplayRanges instance
 * @param offsets Offsets to map to
 * @param condition A condition. Ranges not fulfilling this condition are not included in the result. If no condition is given, all ranges are included.
 */
export function getRangeMap<T>(displayRanges: DisplayRanges<T>, offsets: number[], condition?: (value: T) => boolean): Map<T, DisplayGroup[]> {
    const ranges = displayRanges.collect(condition);
    const res = new Map<T, DisplayGroup[]>();
    for (const r of ranges) {
        let groups = res.get(r.value);
        if (!groups) {
            groups = [];
            res.set(r.value, groups);
        }
        groups.push(mapRange(r, offsets));
    }
    return res;
}
