/**
 * SharedArrayBuffer aware text decoder
 */
export class SharedTextDecoder {
    textDecoder = new TextDecoder();
    decode(input, options) {
        input = input instanceof Uint8Array &&
            typeof SharedArrayBuffer !== "undefined" &&
            input.buffer instanceof SharedArrayBuffer ?
            new Uint8Array(input) : input;
        return this.textDecoder.decode(input, options);
    }
}
//# sourceMappingURL=SharedTextDecoder.js.map