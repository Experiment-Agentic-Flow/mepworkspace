import { WebGLExtensions } from "three";
import { WebGLCapabilities } from "three";
import { WebGLInfo } from "three";
export interface BufferGroup {
    start: number;
    count: number;
}
export declare class BufferRenderer {
    protected gl: WebGL2RenderingContext;
    protected extensions: WebGLExtensions;
    protected info: WebGLInfo;
    protected capabilities: WebGLCapabilities;
    protected mode: GLenum;
    protected multiDrawExt: any;
    protected rangeFactor: number;
    private group;
    private starts;
    private counts;
    private instanceCounts;
    constructor(gl: WebGL2RenderingContext, extensions: WebGLExtensions, info: WebGLInfo, capabilities: WebGLCapabilities);
    setMode(mode: GLenum): void;
    setRangeFactor(rangeFactor: number): void;
    protected draw(start: number, count: number): void;
    protected multiDraw(starts: Int32Array, counts: Int32Array, length: number): void;
    protected drawInstanced(start: number, count: number, instanceCount: number): void;
    protected multiDrawInstanced(start: Int32Array, count: Int32Array, instanceCounts: Int32Array, length: number): void;
    protected calculateGroup(rangeStart: number, rangeEnd: number, group: BufferGroup): BufferGroup;
    private fillStartsCountsArrays;
    render(rangeStart: number, rangeEnd: number, group: BufferGroup | BufferGroup[]): void;
    renderInstances(rangeStart: number, rangeEnd: number, group: BufferGroup | BufferGroup[], instanceCount: number): void;
}
