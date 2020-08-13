import { ShaderMaterial, ShaderMaterialParameters } from "three";
import { GlobalMaterialUniforms } from "./RenderingManager";
export declare const depthPeelingFragment = "    \n    uniform int depthPeelingEnabled;\n    uniform int transparent;\n    uniform sampler2D peelingDepthTexture;\n    uniform float depthPrecisionFix;\n    uniform vec2 viewSize;\n    \n    void depthPeelingFragment() {\n        if (depthPeelingEnabled != 0 && transparent != 0) {\n            #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)\n                float depth = gl_FragDepthEXT;\n            #else\n                float depth = gl_FragCoord.z;\n            #endif\n            float prevDepth = texture2D(peelingDepthTexture, gl_FragCoord.xy / viewSize).r;\n            if (prevDepth + depthPrecisionFix >= depth) discard;\n        }\n    }\n";
export declare abstract class DepthPeelingMaterial extends ShaderMaterial {
    readonly isDepthPeelingMaterial = true;
    private _globalUniforms;
    private origTransparent;
    private readonly origOpacity;
    get transparent(): boolean;
    set transparent(v: boolean);
    protected updateTransparency(): void;
    protected constructor(parameters: ShaderMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
}
