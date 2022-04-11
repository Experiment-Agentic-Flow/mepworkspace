import { ITrimbimMaterialsMessage, MessageType } from "./WorkerMessages";
import {IMetaMaterial, LineStyle, Sidedness} from "../common";
import {Color} from "three";
import {TextureManager} from "./TextureManager";
import {Model} from "../TrimBim_generated";

export class MaterialManager {
    private readonly materials: IMetaMaterial[];

    constructor(
        private modelId: string,
        private textureManager: TextureManager,
        private postMessage: (message: any, transfer?: Transferable[]) => void
    ) {
        this.materials = [];
    }

    sendModelMaterials(model: Model): number[] {
        const materials: IMetaMaterial[] = [];
        const geometry = model.geometry();
        const length = geometry.surfaceMaterialsLength();

        for (let i = 0; i < length; i++) {
            const matDef = geometry.surfaceMaterials(i);
            let textureTransparent = false;

            let textureId = matDef.textureId();
            if (textureId === 0x100000000-1) // Unsigned -1
                textureId = undefined;

            if (textureId !== undefined)
                textureTransparent = this.textureManager.isTransparent(textureId);

            const material: IMetaMaterial = {
                color: new Color(matDef.r() / 255, matDef.g() / 255 , matDef.b() / 255),
                side: matDef.sidedness(),
                lineStyle: matDef.lineStyle(),
                textureId: textureId,
                opacity: matDef.a() / 255,
                transparent: textureTransparent || matDef.a() < 255,
                metalness: matDef.metallic(),
                roughness: matDef.roughness()
            };

            materials.push(material);
        }
        return this.sendMaterials(materials);
    }

    sendMaterials(materials: IMetaMaterial[]): number[] {
        const ids: number[] = [];
        const newMaterials: IMetaMaterial[] = [];
        mainLoop: for (const material of materials) {
            for (let i = 0, l = this.materials.length; i < l; i++) {
                if (this.equal(material, this.materials[i])) {
                    ids.push(i); continue mainLoop;
                }
            }
            this.materials.push(material);
            newMaterials.push(material);
            ids.push(this.materials.length - 1);
        }
        this.postMessage({ type: MessageType.ADD_MATERIAL, modelId: this.modelId, materials: newMaterials } as ITrimbimMaterialsMessage);
        return ids;
    }

    private equal(m1: IMetaMaterial, m2: IMetaMaterial): boolean {
        return (m1.color === m2.color || m1.color && m2.color && m1.color.r === m2.color.r && m1.color.g === m2.color.g && m1.color.b === m2.color.b) &&
            this.eq(m1.opacity, m2.opacity, 1.0) &&
            this.eq(m1.side, m2.side, Sidedness.Single) &&
            this.eq(m1.lineStyle, m2.lineStyle, LineStyle.Normal) &&
            m1.textureId === m2.textureId &&
            m1.metalness === m2.metalness &&
            m1.roughness === m2.roughness;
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
