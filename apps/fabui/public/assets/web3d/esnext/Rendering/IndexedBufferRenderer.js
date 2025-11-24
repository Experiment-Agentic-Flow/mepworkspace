import { BufferRenderer } from "./BufferRenderer.js";
// This is analog of WebGLIndexedBufferRenderer from three.js, but with multi_draw extension support
export class IndexedBufferRenderer extends BufferRenderer {
    type;
    bytesPerElement;
    constructor(gl, extensions, info, capabilities) {
        super(gl, extensions, info, capabilities);
    }
    setIndex(value) {
        this.type = value.type;
        this.bytesPerElement = value.bytesPerElement;
    }
    calculateGroup(rangeStart, rangeEnd, group) {
        const g = super.calculateGroup(rangeStart, rangeEnd, group);
        g.start *= this.bytesPerElement;
        return g;
    }
    draw(start, count) {
        this.gl.drawElements(this.mode, count, this.type, start);
    }
    multiDraw(start, count, length) {
        this.multiDrawExt.multiDrawElementsWEBGL(this.mode, count, 0, this.type, start, 0, length);
    }
    drawInstanced(start, count, instanceCount) {
        if (this.capabilities.isWebGL2)
            this.gl.drawElementsInstanced(this.mode, count, this.type, start, instanceCount);
        else
            this.extensions.get("ANGLE_instanced_arrays").drawElementsInstancedANGLE(this.mode, count, this.type, start, instanceCount);
    }
    multiDrawInstanced(start, count, instanceCounts, length) {
        this.multiDrawExt.multiDrawElementsInstancedWEBGL(this.mode, count, 0, this.type, start, 0, instanceCounts, 0, length);
    }
}
//# sourceMappingURL=IndexedBufferRenderer.js.map