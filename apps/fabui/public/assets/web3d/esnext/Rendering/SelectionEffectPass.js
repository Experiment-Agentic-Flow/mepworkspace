import { Scene, LinearFilter, RGBAFormat, Color, Points, BufferGeometry, RenderTarget, Matrix4 } from "three";
import { EffectPass } from "./EffectPass.js";
import { MeshLineGeometry } from "../CustomObjects/MeshLineGeometry.js";
import { iterateTypedRanges } from "../Helpers/common-utils.js";
import { MeshPointsGeometry } from "../CustomObjects/MeshPointsGeometry.js";
import { Checksum } from "../Helpers/Checksum.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
export class SelectionEffectPass extends EffectPass {
    selectionScene;
    renderTargetMask;
    renderTargetOutline;
    maskPass;
    outlinePass;
    shouldClear;
    maskColor = new Color(0x000000);
    edgeStrength = 5.0;
    fillStrength = 0.1;
    checksum = new Checksum();
    constructor(api, material, renderingManager) {
        super(material);
        this.selectionScene = new Scene();
        this.shouldClear = true;
        this.renderTargetMask = new RenderTarget(1, 1, {
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            format: RGBAFormat,
            samples: renderingManager.msaaSamples
        });
        this.renderTargetOutline = new RenderTarget(1, 1, {
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            stencilBuffer: false,
            depthBuffer: false,
            format: RGBAFormat,
        });
        this.maskPass = new RenderPass(this.selectionScene, api.camera);
        this.maskPass.clear = false;
    }
    render(renderer, writeBuffer) {
        if (this.selectionScene.children.length > 0 || this.shouldClear) {
            renderer.setRenderTarget(this.renderTargetMask);
            renderer.setClearColor(0xffffff, 1);
            renderer.clear();
            this.maskPass.render(renderer, undefined, this.renderTargetMask, undefined, undefined);
            this.outlinePass.render(renderer, this.renderTargetOutline);
            super.render(renderer, writeBuffer);
            this.shouldClear = false;
        }
    }
    addObject(modelId, id, object) {
        this.addObjectGroups(modelId, id, object);
        return this;
    }
    addObjectGroups(modelId, id, object, groups = [{ start: 0, count: Infinity }]) {
        const cloned = this.addClone(modelId, id, object, groups);
        const geom = cloned.geometry;
        if (geom.groups.length === 0) {
            if (!Array.isArray(cloned.material))
                cloned.material = [cloned.material];
            if (Array.isArray(groups)) {
                for (const group of groups)
                    geom.addGroup(group.start, group.count, 0);
            }
            else {
                iterateTypedRanges(groups, (start, count) => {
                    geom.addGroup(start, count, 0);
                });
            }
        }
        return this;
    }
    // Used by ADMS DiagramPlugin
    addObjectInstances(modelId, id, object, instanceIds) {
        const cloned = this.addClone(modelId, id, object);
        if (Array.isArray(instanceIds) && cloned.isInstancedMesh && object.isInstancedMesh) {
            cloned.count = instanceIds.length;
            const m = new Matrix4();
            for (let i = 0; i < instanceIds.length; i++) {
                object.getMatrixAt(instanceIds[i], m);
                cloned.setMatrixAt(i, m);
            }
        }
        return this;
    }
    addClone(modelId, id, object, groups) {
        const key = this.checksum.clear().add(modelId).add(id).get();
        let cloned = this.selectionScene.getObjectByProperty("key", key);
        const isLine = object.geometry.isMeshLineGeometry;
        const isPoint = object.geometry.isMeshPointGeometry;
        if (!cloned) {
            cloned = object.clone(false);
            // @ts-ignore
            cloned["key"] = key;
            cloned.matrixAutoUpdate = false;
            cloned.matrix = object.matrixWorld;
            this.selectionScene.add(cloned);
        }
        cloned.geometry = isLine ? new MeshLineGeometry() : isPoint ? new MeshPointsGeometry() : new BufferGeometry();
        const geom = cloned.geometry;
        const g = object.geometry;
        geom.boundingBox = g.boundingBox;
        geom.boundingSphere = g.boundingSphere;
        geom.attributes = g.attributes;
        geom.setIndex(g.getIndex());
        if (object instanceof Points || isPoint || isLine)
            this.replaceLineOrPointMaterial(object, cloned, groups);
        else {
            cloned.material = this.maskMaterial;
            geom.clearGroups();
        }
        return cloned;
    }
    replaceLineOrPointMaterial(object, cloned, groups) {
        // clone material instead of using maskMaterial, to make point selection repeat the shape of the icon texture and line widths be the same
        const cloneMaterial = (m) => {
            const c = m.clone();
            c.opacity = 1;
            c.transparent = false;
            c.color = this.maskColor;
            return c;
        };
        if (!Array.isArray(object.material)) {
            cloned.material = cloneMaterial(object.material);
            cloned.geometry.clearGroups();
            return;
        }
        const geom = object.geometry;
        // Use same material, if original object has multiple materials and geometry groups, relevant for points and lines
        if (geom.getNonInstancedGroups && Array.isArray(object.geometry.groups) && Array.isArray(groups) && Array.isArray(object.material)) {
            cloned.material = object.material.map(m => cloneMaterial(m));
            cloned.geometry.clearGroups();
            for (const g of this.findGroupsIntersection(geom.getNonInstancedGroups(), groups))
                cloned.geometry.addGroup(g.start, g.count, g.materialIndex);
            return;
        }
        cloned.material = object.material.map(cloneMaterial);
        cloned.geometry.clearGroups();
    }
    findGroupsIntersection(objectGroups, highlightGroups) {
        const result = [];
        for (const group1 of objectGroups) {
            const end1 = group1.start + group1.count - 1;
            for (const group2 of highlightGroups) {
                const end2 = group2.start + group2.count - 1;
                const intersectionStart = Math.max(group1.start, group2.start);
                const intersectionEnd = Math.min(end1, end2);
                if (intersectionStart <= intersectionEnd) {
                    const intersectionCount = intersectionEnd - intersectionStart + 1;
                    result.push({
                        start: intersectionStart,
                        count: intersectionCount,
                        materialIndex: group1.materialIndex
                    });
                }
            }
        }
        return result;
    }
    removeObject(modelId, id) {
        const key = this.checksum.clear().add(modelId).add(id).get();
        const cloned = this.selectionScene.getObjectByProperty("key", key);
        this.selectionScene.remove(cloned);
        if (this.selectionScene.children.length === 0)
            this.shouldClear = true;
        return this;
    }
    clearObjects() {
        this.selectionScene.clear();
        this.shouldClear = true;
    }
    setSize(width, height) {
        this.renderTargetMask.setSize(width, height);
        const w = width / window.devicePixelRatio;
        const h = height / window.devicePixelRatio;
        this.maskPass.setSize(w, h);
        this.renderTargetOutline.setSize(w, h);
        this.outlinePass.getFullscreenMaterial().updatePixelRatio();
        this.shouldClear = true;
    }
}
//# sourceMappingURL=SelectionEffectPass.js.map