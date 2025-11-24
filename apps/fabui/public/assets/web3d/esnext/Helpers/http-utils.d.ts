import http, { IncomingMessage } from "http";
export declare const sharedArrayBufferHeaders: {
    "Cross-Origin-Opener-Policy": string;
    "Cross-Origin-Embedder-Policy": string;
    "Cross-Origin-Resource-Policy": string;
};
export declare const wasmMimeFix: (req: IncomingMessage, res: http.ServerResponse) => void;
