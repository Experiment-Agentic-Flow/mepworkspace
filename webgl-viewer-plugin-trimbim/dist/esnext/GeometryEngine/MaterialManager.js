import { Trimble } from "../TrimBim_generated";
var TextureType = Trimble.Technology.TrimBim.Fbs.TextureType;
export class MaterialManager {
    constructor(modelId, postMessage = self.postMessage.bind(self)) {
        this.modelId = modelId;
        this.postMessage = postMessage;
        this.materials = [];
    }
    addModelMaterials(model) {
        const materials = [];
        const geometry = model.geometry();
        const length = geometry.surfaceMaterialsLength();
        for (let i = 0; i < length; i++) {
            const matDef = geometry.surfaceMaterials(i);
            let image;
            let textureTransparent = false;
            const id = matDef.textureId();
            if (id !== 4294967295) {
                // Unsigned -1
                const tex = geometry.textures(id);
                image = new Int8Array(tex.bytesLength());
                image.set(tex.bytesArray());
                textureTransparent = tex.type() === TextureType.Png;
            }
            const material = {
                color: matDef.b() | (matDef.g() << 8) | (matDef.r() << 16),
                side: matDef.sidedness(),
                image: image,
                opacity: matDef.a() / 255,
                transparent: textureTransparent || matDef.a() < 255
            };
            materials.push(material);
        }
        return this.addMaterials(materials);
    }
    addMaterials(materials) {
        const ids = [];
        const newMaterials = [];
        mainLoop: for (const material of materials) {
            for (let i = 0, l = this.materials.length; i < l; i++) {
                if (this.equal(material, this.materials[i], i)) {
                    ids.push(i);
                    continue mainLoop;
                }
            }
            this.materials.push(material);
            newMaterials.push(material);
            ids.push(this.materials.length - 1);
        }
        const transfer = [];
        for (const m of newMaterials)
            if (m.image && typeof m.image !== "number")
                transfer.push(m.image.buffer);
        this.postMessage({ type: 1 /* UPDATE_MATERIAL */, modelId: this.modelId, materials: newMaterials }, transfer);
        return ids;
    }
    equal(m1, m2, m2Id) {
        return m1.color === m2.color &&
            this.eq(m1.opacity, m2.opacity, 1.0) &&
            this.eq(m1.side, m2.side, Trimble.Technology.TrimBim.Fbs.Sidedness.Single) &&
            (m1.image === m2.image || m1.image === m2Id);
    }
    eq(v1, v2, def) {
        return v1 === v2 ||
            v1 === undefined && v2 === def ||
            v1 === def && v2 === undefined;
    }
    getMaterial(id) {
        return this.materials[id];
    }
}
//# sourceMappingURL=MaterialManager.js.map