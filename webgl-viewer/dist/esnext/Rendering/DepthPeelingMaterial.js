import { ShaderMaterial, NormalBlending, NoBlending } from "three";
export class DepthPeelingMaterial extends ShaderMaterial {
    constructor(parameters, globalUniforms) {
        super(parameters);
        this.isDepthPeelingMaterial = true;
        this._globalUniforms = globalUniforms;
        this.origOpacity = parameters.uniforms.opacity.value;
        this.origTransparent = parameters.transparent;
        // replace transparent property of parent class with get/set
        delete this.transparent;
    }
    // @ts-ignore
    get transparent() {
        if (this._globalUniforms && this._globalUniforms.globalTransparent !== undefined)
            return this._globalUniforms.globalTransparent;
        return this.origTransparent;
    }
    set transparent(v) {
        this.origTransparent = v;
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
}
//# sourceMappingURL=DepthPeelingMaterial.js.map