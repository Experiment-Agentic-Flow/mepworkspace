/**
 * Helper: Performs a backwards forEach on an array
 * @param arr The array
 * @param f The function to be applied
 */
export function forEachRev(arr, f) {
    for (let i = arr.length - 1; i >= 0; --i)
        f(arr[i], i);
}
/**
 * Helper: Loads a binary file from the given url and reads its bytes.
 * @param src The path to read the file from
 */
export async function loadBinaryFile(src) {
    return new Promise((resolve, reject) => {
        const r = new XMLHttpRequest();
        r.open("GET", src, true);
        r.withCredentials = true;
        r.responseType = "arraybuffer";
        r.onload = () => {
            const arrayBuffer = r.response;
            if (arrayBuffer) {
                const byteArray = new Uint8Array(arrayBuffer);
                resolve(byteArray);
            }
            else {
                reject("Error loading file");
            }
        };
        r.send(null);
    });
}
//# sourceMappingURL=generator-utils.js.map