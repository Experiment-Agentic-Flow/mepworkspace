import { Model } from "../Model";
import { Box3, Texture, Vector3 } from "three";
import { PointIconBatch } from "./PointIconBatch";
export class PointIconModel extends Model {
    constructor(_data, _camera, _container, _renderingManager) {
        super("icons");
        this._data = _data;
        this._camera = _camera;
        this._container = _container;
        this._renderingManager = _renderingManager;
        this.batchSize = 400;
        this.badgeAtlasSize = 11;
        this.iconSizeInAtlas = 128;
        this.iconsAtlas = new Texture();
        this.canvas2d = document.createElement("canvas");
        this.context2d = this.canvas2d.getContext("2d");
        this.pick = (() => {
            return (caster) => {
                if (this.batches.length === 0)
                    return;
                const intersection = caster.intersectObjects(this.batches.map(b => b.icons), false)[0];
                if (intersection) {
                    const cluster = this.batches.find(b => b.icons === intersection.object).getCluster(intersection.index);
                    const result = { model: this, id: cluster.mainIcon.id, childrenIds: cluster.iconIds, object: null, ray: caster.ray, pickPriority: 1 };
                    return Promise.resolve(Object.assign(result, intersection));
                }
            };
        })();
        this.badgeTextureAtlas = this.createBadgeTextureAtlas();
    }
    get batches() {
        return this.children;
    }
    createBadgeTextureAtlas() {
        const size = 64;
        const canvas2d = document.createElement("canvas");
        const context2d = canvas2d.getContext("2d");
        canvas2d.width = size * this.badgeAtlasSize;
        canvas2d.height = size;
        context2d.font = (size * 0.8) + "px Arial";
        context2d.textAlign = "center";
        context2d.textBaseline = "middle";
        for (let i = 0; i < this.badgeAtlasSize; i++) {
            context2d.fillStyle = "white";
            context2d.beginPath();
            context2d.rect(size * i, 0, size, size);
            context2d.fill();
            context2d.lineWidth = 6;
            context2d.strokeStyle = "gray";
            context2d.stroke();
            context2d.fillStyle = "black";
            context2d.fillText(i === this.badgeAtlasSize - 1 ? "•" : i.toString(), size * (i + 0.5), size * 0.5 + 5);
        }
        const texture = new Texture(canvas2d);
        texture.needsUpdate = true;
        return texture;
    }
    async update() {
        if (this._data.length === 0) {
            this.clear();
            this._renderingManager.redraw();
            return;
        }
        await this.createIconTextureAtlas();
        for (const batch of this.batches)
            batch.clearData();
        for (const icon of this._data) {
            const batchPosition = new Vector3().copy(icon.position).divideScalar(this.batchSize).round().multiplyScalar(this.batchSize);
            let batch = this.batches.find(b => b.position.distanceToSquared(batchPosition) < 0.01);
            if (!batch) {
                batch = new PointIconBatch(this._camera, this._container, this._renderingManager, this.badgeTextureAtlas, this.badgeAtlasSize, this.iconsAtlas, this.iconPaths);
                batch.position.copy(batchPosition);
                this.add(batch);
            }
            batch.addIconData(icon);
        }
        for (const batch of this.batches) {
            if (!batch.isEmpty())
                batch.update();
            else
                this.remove(batch);
        }
        this.computeBoundingBox();
        this._renderingManager.redraw();
    }
    clear() {
        if (this.batches)
            this.remove(...this.batches);
    }
    async createIconTextureAtlas() {
        const iconPaths = Array.from(new Set(this._data.map(p => p.iconPath)));
        if (this.iconPaths && !iconPaths.find(p => !this.iconPaths.includes(p)))
            return;
        if (!this.iconPaths) {
            this.iconPaths = iconPaths;
        }
        else {
            this.iconPaths.length = 0;
            this.iconPaths.push(...iconPaths);
        }
        this.canvas2d.width = this.iconSizeInAtlas * iconPaths.length;
        this.canvas2d.height = this.iconSizeInAtlas;
        for (let i = 0; i < iconPaths.length; i++)
            this.context2d.drawImage(await this.createImage(iconPaths[i]), this.iconSizeInAtlas * i, 0, this.iconSizeInAtlas, this.iconSizeInAtlas);
        this.iconsAtlas.image = this.canvas2d;
        this.iconsAtlas.needsUpdate = true;
    }
    async createImage(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.crossOrigin = "anonymous";
            img.src = url;
        });
    }
    computeBoundingBox() {
        this.boundingBox.value.makeEmpty();
        const tempBox = new Box3();
        this.batches.forEach(batch => {
            if (batch.icons.geometry.boundingBox) {
                tempBox.copy(batch.icons.geometry.boundingBox).min.add(batch.position);
                tempBox.max.add(batch.position);
                this.boundingBox.value.union(tempBox);
            }
        });
        this.boundingBox.next(this.boundingBox.value);
    }
}
//# sourceMappingURL=PointIconModel.js.map