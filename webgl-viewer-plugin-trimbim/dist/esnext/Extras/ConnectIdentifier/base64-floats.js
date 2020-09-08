export function decodeBase64ToFloats(encodedString) {
    const rawString = atob(encodedString);
    const sizeBytes = rawString.length;
    const arrayBuffer = new ArrayBuffer(sizeBytes);
    const uint8Array = new Uint8Array(arrayBuffer);
    for (let i = 0; i < rawString.length; ++i) {
        uint8Array[i] = rawString[i].charCodeAt(0);
    }
    const float32Array = new Float32Array(arrayBuffer);
    const floats = [];
    for (let i = 0; i < sizeBytes / 4; ++i) {
        floats[i] = float32Array[i];
    }
    return floats;
}
export function encodeFloatsToBase64(floats) {
    const sizeBytes = floats.length * 4;
    const arrayBuffer = new ArrayBuffer(sizeBytes);
    const float32Array = new Float32Array(arrayBuffer);
    for (let i = 0; i < floats.length; ++i) {
        float32Array[i] = floats[i];
    }
    const uint8Array = new Uint8Array(arrayBuffer);
    let rawString = '';
    uint8Array.forEach((value, index, array) => {
        rawString += String.fromCharCode(array[index]);
    });
    return btoa(rawString);
}
//# sourceMappingURL=base64-floats.js.map