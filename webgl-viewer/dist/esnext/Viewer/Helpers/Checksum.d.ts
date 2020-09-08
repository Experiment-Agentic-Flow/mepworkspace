/**
 * Calculates a simple 32-bit checksum from a dynamic object.
 * Currently using crc32, but could be replaced.
 * The checksum is computed on most primitive types that are found in the object recursively, but
 * with some truncations (see flattenObject()).
 * @param obj The object to get the checksum on
 */
export declare function getChecksum(obj: any): number;
