import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader";
export class FXAAPass extends ShaderPass {
    constructor() {
        super(FXAAShader);
    }
    render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
        super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    }
    setSize(width, height) {
        super.setSize(width, height);
        this.material.uniforms.resolution.value.x = 1 / width;
        this.material.uniforms.resolution.value.y = 1 / height;
    }
}
//# sourceMappingURL=FXAAPass.js.map