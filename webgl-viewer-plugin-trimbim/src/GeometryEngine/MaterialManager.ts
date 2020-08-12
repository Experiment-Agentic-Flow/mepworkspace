import { ITrimbimMaterialsMessage, MessageType } from "./ThreadWorkerMessages";
import { Trimble } from "../TrimBim_generated";
import { IMetaMaterial } from "../Model/ModelBuilderTypes";
import TextureType = Trimble.Technology.TrimBim.Fbs.TextureType;

declare var self: DedicatedWorkerGlobalScope;

export class MaterialManager {
    private readonly materials: IMetaMaterial[];

    constructor(
        private modelId: string,
        private postMessage: (message: any, transfer: Transferable[]) => void = self.postMessage.bind(self)
    ) {
        this.materials = [];
    }

    addModelMaterials(model: Trimble.Technology.TrimBim.Fbs.Model): number[] {
        const materials: IMetaMaterial[] = [];
        const geometry = model.geometry();
        const length = geometry.surfaceMaterialsLength();

        for (let i = 0; i < length; i++) {
            const matDef = geometry.surfaceMaterials(i);
            let image: Int8Array;
            let textureTransparent = false;

            const id = matDef.textureId();

            if (id !== 4294967295) {
                // Unsigned -1

                const tex = geometry.textures(id);
                image = new Int8Array(tex.bytesLength());
                image.set(tex.bytesArray());
                textureTransparent = tex.type() === TextureType.Png;
            }

            const material: IMetaMaterial = {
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

    addMaterials(materials: IMetaMaterial[]): number[] {
        const ids: number[] = [];
        const newMaterials: IMetaMaterial[] = [];
        mainLoop: for (const material of materials) {
            for (let i = 0, l = this.materials.length; i < l; i++) {
                if (this.equal(material, this.materials[i], i)) {
                    ids.push(i); continue mainLoop;
                }
            }
            this.materials.push(material);
            newMaterials.push(material);
            ids.push(this.materials.length - 1);
        }
        const transfer: Transferable[] = [];
        for (const m of newMaterials)
            if (m.image && typeof m.image !== "number") transfer.push(m.image.buffer);
        this.postMessage({ type: MessageType.UPDATE_MATERIAL, modelId: this.modelId, materials: newMaterials } as ITrimbimMaterialsMessage, transfer);
        return ids;
    }

    private equal(m1: IMetaMaterial, m2: IMetaMaterial, m2Id: number): boolean {
        return m1.color === m2.color &&
            this.eq(m1.opacity, m2.opacity, 1.0) &&
            this.eq(m1.side, m2.side, Trimble.Technology.TrimBim.Fbs.Sidedness.Single) &&
            (m1.image === m2.image || m1.image === m2Id);
    }

    private eq(v1: any, v2: any, def: any): boolean {
        return v1 === v2 ||
            v1 === undefined && v2 === def ||
            v1 === def && v2 === undefined;
    }

    getMaterial(id: number): IMetaMaterial {
        return this.materials[id];
    }
}
