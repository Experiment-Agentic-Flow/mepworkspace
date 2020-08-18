/**
 * Calculates a simple 32-bit checksum from an array of data.
 * Quick experimentation indicates both speed and relative rarity of hash collisions.
 * Currently based on the crc32 hashing algorithm, but not well tested. Can be replaced with
 * other implementations.
 * https://en.wikipedia.org/wiki/Cyclic_redundancy_check
 * https://stackoverflow.com/questions/27939882/fast-crc-algorithm
 * @param data The data to find a checksum on
 */
function crc32(data: Uint8Array): number {
    const POLY = 0x82f63b78;
    let crc = ~0;
    for (let i=0, l=data.length; i<l; ++i) {
        crc ^= data[i];
        for (let k=0; k<8; ++k)
            crc = crc & 1 ? (crc >> 1) ^ POLY : crc >> 1;
    }
    return ~crc;
}

/**
 * Flattens an object recursively into an array of numbers. Takes most data types into account but
 * not all. NB: The flattening is not unique: E.g., it does not encode hierarchy information so it
 * is easy to obtain duplicates.
 * @param obj The object to flatten
 */
function flattenObject(obj: object): number[] {
    const res: any[] = [];
    const processPrimitive = <T extends unknown>(v: T): void => {
        switch (typeof v) {
            case "number":
                res.push(v);
                break;
            case "string":
                res.push(...Array.from(v).map(c => c.charCodeAt(0)));
                break;
            case "boolean":
                res.push(v ? 1 : 0);
                break;
            case "bigint":
                res.push(Number(v));
                break;
            default:        // Other primitives are ignored
                break;
        }
    };
    const recurse = <T extends unknown>(o: T): void => {
        if (Array.isArray(o)) {
            o.forEach(processPrimitive);
        } else if (typeof o === "object") {
            const entries = Object.entries(o as object);
            if (entries.length === 0) return;
            entries.forEach(([key, value]) => {
                processPrimitive(key);
                recurse(value);
            });
        } else {
            processPrimitive(o);
        }
    };
    recurse(obj);
    return res;
}

/**
 * Calculates a simple 32-bit checksum from a dynamic object.
 * Currently using crc32, but could be replaced.
 * The checksum is computed on most primitive types that are found in the object recursively, but
 * with some truncations (see flattenObject()).
 * @param obj The object to get the checksum on
 */
export function getChecksum(obj: any): number {
    const arr = Uint32Array.from(flattenObject(obj));
    const arr8 = new Uint8Array(arr.length*4);
    for (let i=0; i<arr.length; ++i) {
        arr8[4*i    ] = (arr[i] >>> 24);
        arr8[4*i + 1] = (arr[i] >>> 16);
        arr8[4*i + 2] = (arr[i] >>> 8 );
        arr8[4*i + 3] = (arr[i]       );
    }
    return crc32(arr8);
}
