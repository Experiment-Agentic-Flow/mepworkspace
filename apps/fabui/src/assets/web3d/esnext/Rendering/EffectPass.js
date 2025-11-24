import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { Scene, OrthographicCamera, Mesh, BufferGeometry, BufferAttribute } from "three";
export class EffectPass extends Pass {
    screen;
    scene;
    camera;
    constructor(material) {
        super();
        this.scene = new Scene();
        this.camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.setFullscreenMaterial(material);
    }
    getFullscreenMaterial() {
        return (this.screen !== null) ? this.screen.material : null;
    }
    setFullscreenMaterial(material) {
        let screen = this.screen;
        if (screen) {
            screen.material = material;
        }
        else {
            screen = new Mesh(getFullscreenTriangle(), material);
            screen.frustumCulled = false;
            if (!this.scene)
                this.scene = new Scene();
            this.scene.add(screen);
            this.screen = screen;
        }
    }
    render(renderer, writeBuffer) {
        renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
        renderer.render(this.scene, this.camera);
    }
    dispose() {
        this.screen.geometry.dispose();
    }
}
let geometry;
function getFullscreenTriangle() {
    if (!geometry) {
        const vertices = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
        const uvs = new Float32Array([0, 0, 2, 0, 0, 2]);
        geometry = new BufferGeometry();
        geometry.setAttribute("position", new BufferAttribute(vertices, 3));
        geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
    }
    return geometry;
}
//# sourceMappingURL=EffectPass.js.map