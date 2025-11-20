/**
 * Helper: Performs a backwards forEach on an array
 * @param arr The array
 * @param f The function to be applied
 */
export declare function forEachRev<T>(arr: T[], f: (e: T, i?: number) => void): void;
/**
 * Helper: Loads a binary file from the given url and reads its bytes.
 * @param src The path to read the file from
 */
export declare function loadBinaryFile(src: string): Promise<Uint8Array>;
