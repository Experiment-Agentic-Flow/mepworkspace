
export function decodeBase64ToDoubles(encodedString: string): number[] {
    const rawString = atob(encodedString);
    const sizeBytes = rawString.length;
    const arrayBuffer = new ArrayBuffer(sizeBytes);
    const uint8Array = new Uint8Array(arrayBuffer);
    for (let i = 0; i < rawString.length; ++i) {
        uint8Array[i] = rawString[i].charCodeAt(0);
    }
    const float64Array = new Float64Array(arrayBuffer);
    const doubles: number[] = [];
    for (let i = 0; i < sizeBytes / 8; ++i) {
        doubles[i] = float64Array[i];
    }
    return doubles;
}

export function encodeDoublesToBase64(doubles: number[]): string {
    const sizeBytes = doubles.length * 8;
    const arrayBuffer = new ArrayBuffer(sizeBytes);
    const float64Array = new Float64Array(arrayBuffer);
    for (let i = 0; i < doubles.length; ++i) {
        float64Array[i] = doubles[i];
    }
    const uint8Array = new Uint8Array(arrayBuffer);
    let rawString = '';
    uint8Array.forEach((value: number, index: number, array: Uint8Array) => {
        rawString += String.fromCharCode(array[index]);
    });
    return btoa(rawString);
}
