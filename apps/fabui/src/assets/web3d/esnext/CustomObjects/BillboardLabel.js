import { Object3D, Vector2, Vector3 } from "three";
import { MeshPointsGeometry } from "./MeshPointsGeometry.js";
import { BorderMask } from "../Helpers/TextureGenerator.js";
import { MeshPoints } from "./MeshPoints.js";
import { Web3DMeshPointsMaterial } from "../Rendering/Web3DMeshPointsMaterial.js";
import { worldToScreenPoint } from "../Picker/Picker.js";
import { Web3DMeshPointsNodeMaterial } from "../Rendering/WebGPU/Web3DMeshPointsNodeMaterial.js";
export { BorderMask };
export class BillboardLabel extends Object3D {
    _api;
    generator;
    sample;
    alignment = new Vector2();
    offset = new Vector2();
    text = "";
    textResolutionRatio = 1;
    color = "#000000";
    backgroundColor; // No background colour means transparent
    borderColor;
    borderMask = BorderMask.None;
    outlineWidth;
    outlineColor;
    margin = 3;
    fontSize = 1;
    fontSizeUnit = "rem";
    font = `"Open Sans", sans-serif`;
    fontWeight = "bold";
    labelObject;
    material;
    geom;
    constructor(_api, generator) {
        super();
        this._api = _api;
        this.generator = generator;
        this.generator.scaleByPixelRatio = false;
        this.geom = new MeshPointsGeometry();
        this.geom.setPositions(new Float32Array(3));
        this.geom.setPointUv(new Float32Array(4));
        this.geom.setPointSizes(new Float32Array(4));
        this.geom.groups = undefined;
        const params = {
            sizeAttenuation: false,
            depthTest: false,
            transparent: true,
            usePointUv: true,
            useSizeBuffer: true,
            clippingPlanes: this._api.renderingManager.clippingPlanes,
        };
        this.material = this._api.renderingManager.isWebgpu() ?
            new Web3DMeshPointsNodeMaterial(params, this._api.renderingManager.uniforms) :
            new Web3DMeshPointsMaterial(params, this._api.renderingManager.uniforms);
        this.labelObject = new MeshPoints(this.geom, this.material, this._api.camera, this._api.container);
        this.labelObject.useBillboardPicking = true;
        this.add(this.labelObject);
        this.sample = this.generator.generateTextTexture(false);
    }
    updateTexture() {
        this.generator.updateTextTexture(this.sample.atlasIndex, {
            text: this.text,
            font: this.font,
            size: this.fontSize * this.textResolutionRatio,
            sizeUnit: this.fontSizeUnit,
            weight: this.fontWeight,
            margin: this.margin * this.textResolutionRatio,
            color: this.color,
            backgroundColor: this.backgroundColor,
            borderColor: this.borderColor,
            borderWidth: this.textResolutionRatio,
            borderMask: this.borderMask,
            outlineWidth: this.outlineWidth * this.textResolutionRatio,
            outlineColor: this.outlineColor,
        }, false);
        const texture = this.generator.getAtlasTexture(this.sample.atlasIndex);
        // The texture may have been replaced:
        if (this.material.uniforms.map.value !== texture)
            this.material.uniforms.map.value = texture;
        this.updateAttributes();
    }
    updateAttributes() {
        const texture = this.material.uniforms.map.value;
        if (texture) {
            this.geom.getAttribute('pointUv').array.set([
                this.sample.offsetX / texture.image.width,
                this.sample.offsetY / texture.image.height,
                (this.sample.offsetX + this.sample.width) / texture.image.width,
                (this.sample.offsetY + this.sample.height) / texture.image.height,
            ]);
            this.geom.getAttribute('pointUv').needsUpdate = true;
        }
        this.geom.getAttribute('pointSize').array.set([
            this.width * (-0.5 + this.alignment.x) + this.offset.x,
            this.height * (-0.5 + this.alignment.y) + this.offset.y,
            this.width * (0.5 + this.alignment.x) + this.offset.x,
            this.height * (0.5 + this.alignment.y) + this.offset.y,
        ]);
        this.geom.getAttribute('pointSize').needsUpdate = true;
    }
    get width() {
        return this.sample.width / this.textResolutionRatio;
    }
    get height() {
        return this.sample.height / this.textResolutionRatio;
    }
    /**
     * Returns the bounding rectangle of the label in screen coordinates.
     * Meant to be equivalent to getBoundingClientRect() for HTML elements.
     * Notice that device pixel ratio is therefore not taken into account.
     * @param rect - The target rectangle object
     * @returns True, if a size could be calculated, false otherwise (e.g. if label is behind camera)
     */
    getScreenRect = (() => {
        const pos = new Vector3();
        return (rect) => {
            this.getWorldPosition(pos);
            this._api.camera.updateMatrixWorld();
            const screenPoint = worldToScreenPoint(pos, this._api.camera, this._api.container.clientWidth, this._api.container.clientHeight);
            if (!screenPoint)
                return false;
            rect.left = screenPoint.x + this.width * (-0.5 + this.alignment.x) + this.offset.x;
            rect.right = screenPoint.x + this.width * (0.5 + this.alignment.x) + this.offset.x;
            rect.top = screenPoint.y + this.height * (-0.5 + this.alignment.y) + this.offset.y;
            rect.bottom = screenPoint.y + this.height * (0.5 + this.alignment.y) + this.offset.y;
            return true;
        };
    })();
    dispose() {
        this.generator.disposeOfText(this.sample.atlasIndex);
        this.material.dispose();
        this.geom.dispose();
        this.clear();
    }
}
//# sourceMappingURL=BillboardLabel.js.map