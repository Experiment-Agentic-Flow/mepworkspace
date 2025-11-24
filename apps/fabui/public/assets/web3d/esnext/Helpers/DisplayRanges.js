export class DisplayRanges {
    // Stores ranges as [start, count] pairs in a flat array
    rangeData;
    // Stores values corresponding to each range
    values;
    // Total number of elements covered by all ranges
    totalCount;
    constructor(count, initialValue) {
        this.rangeData = [0, count];
        this.values = [initialValue];
        this.totalCount = count;
    }
    /**
     * Sets a value at a specific index, updating ranges efficiently
     * @param index The index to set
     * @param value The value to set at the index
     */
    set(index, value) {
        if (index < 0) {
            throw new Error("Index cannot be negative");
        }
        // Expand the structure if needed
        if (index >= this.totalCount) {
            this.expandToIndex(index);
        }
        const rangeIndex = this.findRangeIndex(index);
        const rangeStart = this.rangeData[rangeIndex * 2];
        const rangeCount = this.rangeData[rangeIndex * 2 + 1];
        const rangeValue = this.values[rangeIndex];
        if (rangeValue === value) {
            // No change needed
            return;
        }
        const rangeEnd = rangeStart + rangeCount;
        // Check neighbors for possible merges
        const leftNeighbor = rangeIndex > 0 ? rangeIndex - 1 : -1;
        const rightNeighbor = rangeIndex < this.values.length - 1 ? rangeIndex + 1 : -1;
        const canMergeLeft = leftNeighbor >= 0 &&
            this.values[leftNeighbor] === value &&
            this.rangeData[leftNeighbor * 2] + this.rangeData[leftNeighbor * 2 + 1] === index;
        const canMergeRight = rightNeighbor >= 0 &&
            this.values[rightNeighbor] === value &&
            index + 1 === this.rangeData[rightNeighbor * 2];
        if (canMergeLeft && canMergeRight) {
            // Merge with both neighbors
            const leftCount = this.rangeData[leftNeighbor * 2 + 1];
            const rightCount = this.rangeData[rightNeighbor * 2 + 1];
            // Update left neighbor to cover all three ranges
            this.rangeData[leftNeighbor * 2 + 1] = leftCount + 1 + rightCount;
            // Remove current and right ranges
            this.rangeData.splice(rangeIndex * 2, 4);
            this.values.splice(rangeIndex, 2);
            return;
        }
        else if (canMergeLeft) {
            // Merge with left neighbor
            this.rangeData[leftNeighbor * 2 + 1]++;
            if (index === rangeStart && rangeCount > 1) {
                // Adjust current range
                this.rangeData[rangeIndex * 2]++;
                this.rangeData[rangeIndex * 2 + 1]--;
            }
            else {
                // Remove current range if empty
                this.rangeData.splice(rangeIndex * 2, 2);
                this.values.splice(rangeIndex, 1);
            }
            return;
        }
        else if (canMergeRight) {
            // Merge with right neighbor
            this.rangeData[rightNeighbor * 2]--;
            this.rangeData[rightNeighbor * 2 + 1]++;
            if (index === rangeEnd - 1 && rangeCount > 1) {
                // Adjust current range
                this.rangeData[rangeIndex * 2 + 1]--;
            }
            else {
                // Remove current range if empty
                this.rangeData.splice(rangeIndex * 2, 2);
                this.values.splice(rangeIndex, 1);
            }
            return;
        }
        // No merging possible - split the range as needed
        if (rangeCount === 1) {
            // Single element range - just change the value
            this.values[rangeIndex] = value;
        }
        else if (index === rangeStart) {
            // At start of range - split into new range and remaining range
            this.rangeData.splice(rangeIndex * 2, 2, rangeStart, 1, rangeStart + 1, rangeCount - 1);
            this.values.splice(rangeIndex, 1, value, rangeValue);
        }
        else if (index === rangeEnd - 1) {
            // At end of range - split into remaining range and new range
            this.rangeData.splice(rangeIndex * 2, 2, rangeStart, rangeCount - 1, rangeEnd - 1, 1);
            this.values.splice(rangeIndex, 1, rangeValue, value);
        }
        else {
            // In middle of range - split into three ranges
            const leftCount = index - rangeStart;
            const rightCount = rangeCount - leftCount - 1;
            this.rangeData.splice(rangeIndex * 2, 2, rangeStart, leftCount, index, 1, index + 1, rightCount);
            this.values.splice(rangeIndex, 1, rangeValue, value, rangeValue);
        }
    }
    /**
     * Expands the structure to include the specified index if needed
     * @param index The index to expand to
     */
    expandToIndex(index) {
        if (index < this.totalCount)
            return;
        const lastRangeIndex = this.values.length - 1;
        const neededExtension = index - this.totalCount + 1;
        this.rangeData[lastRangeIndex * 2 + 1] += neededExtension;
        this.totalCount += neededExtension;
    }
    /**
     * Finds the index of the range that contains the given index
     * @param index The index to find
     * @returns The range index
     */
    findRangeIndex(index) {
        let low = 0;
        let high = this.values.length - 1;
        while (low <= high) {
            const mid = (low + high) >> 1; // Faster than Math.floor
            const rangeStart = this.rangeData[mid * 2];
            const rangeCount = this.rangeData[mid * 2 + 1];
            if (index >= rangeStart && index < rangeStart + rangeCount) {
                return mid;
            }
            else if (index < rangeStart) {
                high = mid - 1;
            }
            else {
                low = mid + 1;
            }
        }
        throw new Error(`Index ${index} not found in ranges`);
    }
    /**
     * Collects all ranges that match the optional condition
     * @param condition Optional filter function
     * @returns Array of range objects
     */
    collect(condition) {
        const result = [];
        for (let i = 0; i < this.values.length; i++) {
            const value = this.values[i];
            if (!condition || condition(value)) {
                result.push({
                    start: this.rangeData[i * 2],
                    count: this.rangeData[i * 2 + 1],
                    value: value
                });
            }
        }
        return result;
    }
    /**
     * Counts the number of ranges that match the optional condition
     * @param condition Optional filter function
     * @returns Number of matching ranges
     */
    count(condition) {
        if (!condition)
            return this.values.length;
        let count = 0;
        for (const value of this.values) {
            if (condition(value))
                count++;
        }
        return count;
    }
    /**
     * Checks if all ranges have the specified value
     * @param value The value to check
     * @returns True if all ranges have this value
     */
    all(value) {
        return this.values.length === 1 && this.values[0] === value;
    }
}
// Helpers:
/**
 * Maps the given range according to the given offsets. If the offsets array is too small, the count
 * is set to Infinity.
 * @param range A range
 * @param offsets An offset array
 * @param output The output DisplayGroup object, for memory management. If not provided, a new one will be created.
 */
function mapRange(range, offsets, output) {
    if (!output)
        output = { start: 0, count: 0 };
    const last = range.start + range.count === offsets.length;
    output.start = offsets[range.start];
    output.count = last ? Infinity : offsets[range.start + range.count] - output.start;
    return output;
}
/**
 * Collects the ranges of the given DisplayRanges instance and maps them according to the given
 * offsets, skipping those ranges not fulfilling the given condition. If the offsets array is too
 * small, the count is set to Infinity.
 * @param displayRanges A DisplayRanges instance
 * @param offsets Offsets to map to
 * @param condition A condition. Ranges not fulfilling this condition are not included in the result. If no condition is given, all ranges are included.
 */
export function getRanges(displayRanges, offsets, condition) {
    return displayRanges.collect(condition).map(r => mapRange(r, offsets));
}
export const getRangesTyped = (() => {
    const bufferRange = { start: 0, count: 0 };
    return (displayRanges, offsets, condition, fn) => {
        const collected = displayRanges.collect(condition);
        const starts = new Uint32Array(collected.length);
        const counts = new Uint32Array(collected.length);
        for (let i = 0; i < collected.length; ++i) {
            const range = collected[i];
            mapRange(range, offsets, bufferRange);
            starts[i] = bufferRange.start;
            counts[i] = bufferRange.count === Infinity ? 0xffffffff : bufferRange.count; // Infinity is represented by 0xffffffff
            if (fn)
                fn(i, range.value);
        }
        return { starts, counts };
    };
})();
/**
 * Finds the complement of the given ranges, in the interval [0, Inf[
 * @param ranges The ranges whose complement is desired
 * @param fn A callback function to be executed for each range in the complement
 */
export const invertRanges = (ranges, fn) => {
    let prev = 0;
    for (let i = 0; i < ranges.starts.length; ++i) {
        const start = ranges.starts[i];
        const count = ranges.counts[i] === 0xffffffff ? Infinity : ranges.counts[i];
        if (start > prev)
            fn(prev, start - prev);
        prev = start + count;
    }
    if (prev !== Infinity)
        fn(prev, Infinity);
};
//# sourceMappingURL=DisplayRanges.js.map