/**
 * Simple incremental checksum builder.
 * Currently based crc32, but could be replaced.
 * https://en.wikipedia.org/wiki/Cyclic_redundancy_check
 * https://stackoverflow.com/questions/27939882/fast-crc-algorithm
 */
export declare class Checksum {
    private static readonly POLY;
    private static readonly MAX_INT32;
    private static readonly MIN_INT32;
    private intPlaceholder;
    private floatPlaceholder;
    private bytes;
    private crc;
    /**
     * Add a primitive to the checksum.
     * If the primitive is of an unsupported type during runtime, it is ignored
     * @param data The primitive to be added
     * @returns Itself, to allow chaining
     */
    add(data: number | boolean | string | object): Checksum;
    /**
     * Gives the checksum of all data added since last clear.
     * @returns A 32-bit checksum as a number
     */
    get(): number;
    /**
     * Resets the builder to initial state.
     * @returns Itself, to allow chaining
     */
    clear(): Checksum;
    /**
     * Increments the checksum with the data currently stored in the placeholder.
     */
    private compute;
}
