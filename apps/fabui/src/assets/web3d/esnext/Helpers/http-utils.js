import fs from "fs";
// Headers required for SharedArrayBuffer
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer#security_requirements
export const sharedArrayBufferHeaders = {
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",
    "Cross-Origin-Resource-Policy": "same-site"
};
// Set proper mime type for *.wasm files
export const wasmMimeFix = (req, res) => {
    if (req.url.endsWith(".wasm")) {
        res.setHeader('Content-Type', 'application/wasm');
        res.write(fs.readFileSync("." + req.url));
        res.end();
        return;
    }
    res.emit('next');
};
//# sourceMappingURL=http-utils.js.map