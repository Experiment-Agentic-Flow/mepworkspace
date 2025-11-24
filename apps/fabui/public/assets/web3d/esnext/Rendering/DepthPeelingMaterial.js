import { ShaderMaterial, NormalBlending, NoBlending } from "three";
export class DepthPeelingMaterial extends ShaderMaterial {
    isDepthPeelingMaterial = true;
    _globalUniforms;
    origTransparent;
    origOpacity;
    // @ts-ignore
    get transparent() {
        if (this._globalUniforms && this._globalUniforms.globalTransparent !== undefined)
            return this._globalUniforms.globalTransparent;
        return this.origTransparent;
    }
    set transparent(v) {
        this.origTransparent = v;
    }
    // @ts-ignore
    get opacity() {
        return this.origOpacity;
    }
    set opacity(v) {
        this.origOpacity = v;
        if (!this._globalUniforms?.globalOpacity && this.uniforms?.opacity)
            this.uniforms.opacity.value = v;
    }
    updateTransparency() {
        if (this._globalUniforms) {
            if (this._globalUniforms.globalOpacity)
                this.uniforms.opacity.value = this.origOpacity * this._globalUniforms.globalOpacity.value;
            const transparent = this.origTransparent || this._globalUniforms.globalTransparent !== undefined;
            this.uniforms.transparent.value = Number(transparent);
            this.blending = transparent ? NormalBlending : NoBlending;
        }
    }
    constructor(parameters, globalUniforms) {
        super(parameters);
        this._globalUniforms = globalUniforms;
        this.origOpacity = parameters.uniforms.opacity.value;
        this.origTransparent = parameters.transparent;
        // Replace transparent and opacity properties of parent class with get/set:
        delete this.transparent;
        delete this.opacity;
    }
}
//# sourceMappingURL=DepthPeelingMaterial.js.map