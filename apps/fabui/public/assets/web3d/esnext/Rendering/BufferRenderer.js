// This is analog of WebGLBufferRenderer from three.js, but with multi_draw extension support
export class BufferRenderer {
    gl;
    extensions;
    info;
    capabilities;
    mode;
    multiDrawExt;
    rangeFactor;
    group = { start: 0, count: 0 };
    starts = new Int32Array(10);
    counts = new Int32Array(10);
    instanceCounts = new Int32Array(10);
    constructor(gl, extensions, info, capabilities) {
        this.gl = gl;
        this.extensions = extensions;
        this.info = info;
        this.capabilities = capabilities;
        this.multiDrawExt = gl.getExtension('WEBGL_multi_draw');
    }
    setMode(mode) {
        this.mode = mode;
    }
    setRangeFactor(rangeFactor) {
        this.rangeFactor = rangeFactor;
    }
    draw(start, count) {
        this.gl.drawArrays(this.mode, start, count);
    }
    multiDraw(starts, counts, length) {
        this.multiDrawExt.multiDrawArraysWEBGL(this.mode, starts, 0, counts, 0, length);
    }
    drawInstanced(start, count, instanceCount) {
        if (this.capabilities.isWebGL2)
            this.gl.drawArraysInstanced(this.mode, start, count, instanceCount);
        else
            this.extensions.get("ANGLE_instanced_arrays").drawArraysInstancedANGLE(this.mode, start, count, instanceCount);
    }
    multiDrawInstanced(start, count, instanceCounts, length) {
        this.multiDrawExt.multiDrawArraysInstancedWEBGL(this.mode, start, 0, count, 0, instanceCounts, 0, length);
    }
    calculateGroup(rangeStart, rangeEnd, group) {
        const groupStart = group !== null ? group.start * this.rangeFactor : 0;
        const groupCount = group !== null ? group.count * this.rangeFactor : Infinity;
        this.group.start = Math.max(rangeStart, groupStart);
        const drawEnd = Math.min(rangeEnd, groupStart + groupCount) - 1;
        this.group.count = Math.max(0, drawEnd - this.group.start + 1);
        return this.group;
    }
    fillStartsCountsArrays(rangeStart, rangeEnd, group) {
        if (group.length > this.starts.length)
            this.starts = new Int32Array(group.length);
        if (group.length > this.counts.length)
            this.counts = new Int32Array(group.length);
        let totalCount = 0;
        for (let i = 0; i < group.length; i++) {
            const g = this.calculateGroup(rangeStart, rangeEnd, group[i]);
            this.starts[i] = g.start;
            this.counts[i] = g.count;
            totalCount += g.count;
        }
        return totalCount;
    }
    render(rangeStart, rangeEnd, group) {
        if (Array.isArray(group)) {
            if (this.multiDrawExt) {
                const totalCount = this.fillStartsCountsArrays(rangeStart, rangeEnd, group);
                this.multiDraw(this.starts, this.counts, group.length);
                this.info.update(totalCount, this.mode, 1);
            }
            else {
                for (let i = 0; i < group.length; i++) {
                    const g = this.calculateGroup(rangeStart, rangeEnd, group[i]);
                    this.draw(g.start, g.count);
                    this.info.update(g.count, this.mode, 1);
                }
            }
        }
        else {
            const g = this.calculateGroup(rangeStart, rangeEnd, group);
            this.draw(g.start, g.count);
            this.info.update(g.count, this.mode, 1);
        }
    }
    renderInstances(rangeStart, rangeEnd, group, instanceCount) {
        if (instanceCount === 0)
            return;
        if (Array.isArray(group)) {
            if (this.multiDrawExt) {
                const totalCount = this.fillStartsCountsArrays(rangeStart, rangeEnd, group);
                if (group.length > this.instanceCounts.length)
                    this.instanceCounts = new Int32Array(group.length);
                this.instanceCounts.fill(instanceCount);
                this.multiDrawInstanced(this.starts, this.counts, this.instanceCounts, group.length);
                this.info.update(totalCount, this.mode, instanceCount);
            }
            else {
                for (let i = 0; i < group.length; i++) {
                    const g = this.calculateGroup(rangeStart, rangeEnd, group[i]);
                    this.drawInstanced(g.start, g.count, instanceCount);
                    this.info.update(g.count, this.mode, instanceCount);
                }
            }
        }
        else {
            const g = this.calculateGroup(rangeStart, rangeEnd, group);
            this.drawInstanced(g.start, g.count, instanceCount);
            this.info.update(g.count, this.mode, instanceCount);
        }
    }
}
//# sourceMappingURL=BufferRenderer.js.map