import { ShaderMaterial, NormalBlending, NoBlending, ShaderMaterialParameters } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";

// language=GLSL
export const depthPeelingFragment = `    
    uniform int depthPeelingEnabled;
    uniform int transparent;
    uniform sampler2D peelingDepthTexture;
    uniform float depthPrecisionFix;
    uniform vec2 viewSize;
    
    void depthPeelingFragment() {
        if (depthPeelingEnabled != 0 && transparent != 0) {
            #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
                float depth = gl_FragDepthEXT;
            #else
                float depth = gl_FragCoord.z;
            #endif
            float prevDepth = texture2D(peelingDepthTexture, gl_FragCoord.xy / viewSize).r;
            if (prevDepth + depthPrecisionFix >= depth) discard;
        }
    }
`;

export abstract class DepthPeelingMaterial extends ShaderMaterial {
    readonly isDepthPeelingMaterial = true;

    private _globalUniforms: GlobalMaterialUniforms;

    private origTransparent: boolean;
    private readonly origOpacity: number;

    get transparent(): boolean {
        if (this._globalUniforms && this._globalUniforms.globalTransparent !== undefined)
            return this._globalUniforms.globalTransparent;
        return this.origTransparent;
    }

    set transparent(v: boolean) {
        this.origTransparent = v;
    }

    protected updateTransparency(): void {
        if (this._globalUniforms) {
            if (this._globalUniforms.globalOpacity) this.uniforms.opacity.value = this.origOpacity * this._globalUniforms.globalOpacity.value;
            const transparent = this.origTransparent || this._globalUniforms.globalTransparent !== undefined;
            this.uniforms.transparent.value = Number(transparent);
            this.blending = transparent ? NormalBlending : NoBlending;
        }
    }

    protected constructor(parameters: ShaderMaterialParameters, globalUniforms?: GlobalMaterialUniforms) {
        super(parameters);
        this._globalUniforms = globalUniforms;
        this.origOpacity = parameters.uniforms.opacity.value;
        this.origTransparent = parameters.transparent;
        // replace transparent property of parent class with get/set
        delete this.transparent;
    }
}
