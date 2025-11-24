import { BufferGroup, BufferRenderer } from "./BufferRenderer.js";
import { WebGLExtensions } from "three";
import { WebGLCapabilities } from "three";
import { WebGLInfo } from "three";
export declare class IndexedBufferRenderer extends BufferRenderer {
    private type;
    private bytesPerElement;
    constructor(gl: WebGL2RenderingContext, extensions: WebGLExtensions, info: WebGLInfo, capabilities: WebGLCapabilities);
    setIndex(value: {
        type: number;
        bytesPerElement: number;
    }): void;
    protected calculateGroup(rangeStart: number, rangeEnd: number, group: BufferGroup): BufferGroup;
    protected draw(start: number, count: number): void;
    protected multiDraw(start: Int32Array, count: Int32Array, length: number): void;
    protected drawInstanced(start: number, count: number, instanceCount: number): void;
    protected multiDrawInstanced(start: Int32Array, count: Int32Array, instanceCounts: Int32Array, length: number): void;
}
