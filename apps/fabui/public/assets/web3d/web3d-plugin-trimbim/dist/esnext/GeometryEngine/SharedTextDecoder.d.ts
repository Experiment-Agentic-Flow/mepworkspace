/**
 * SharedArrayBuffer aware text decoder
 */
export declare class SharedTextDecoder {
    textDecoder: TextDecoder;
    decode(input?: BufferSource, options?: TextDecodeOptions): string;
}
