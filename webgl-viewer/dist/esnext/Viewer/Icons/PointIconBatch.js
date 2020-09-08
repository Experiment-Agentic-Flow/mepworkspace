import { BufferGeometry, Points, Vector2, Object3D } from "three";
import { PointIconClusterer } from "./PointIconClusterer";
import { createGeometryAttribute } from "../Helpers/Utils";
import { RaycastablePoints } from "../../CustomObjects/RaycastablePoints";
import { ViewerPointsMaterial } from "../Rendering/ViewerPointsMaterial";
export class PointIconBatch extends Object3D {
    constructor(_camera, _container, _renderingManager, badgeTextureAtlas, badgeAtlasSize, iconsAtlas, iconPaths) {
        super();
        this._camera = _camera;
        this._container = _container;
        this._renderingManager = _renderingManager;
        this.badgeTextureAtlas = badgeTextureAtlas;
        this.badgeAtlasSize = badgeAtlasSize;
        this.iconsAtlas = iconsAtlas;
        this.iconPaths = iconPaths;
        this._data = [];
        this._clusterer = new PointIconClusterer(this._camera, this._container);
    }
    clearData() {
        this._data = [];
    }
    addIconData(icon) {
        this._data.push(icon);
    }
    isEmpty() {
        return this._data.length === 0;
    }
    update() {
        if (!this.icons)
            this.createIcons(this._data[0]);
        if (!this.badges)
            this.createBadges(this._data[0]);
        this.updateGeometry(this._data);
    }
    getGlobalUniformsWithoutOpacity() {
        const globalUniforms = Object.assign({}, this._renderingManager.uniforms);
        // Ignore global opacity
        delete globalUniforms.globalOpacity;
        delete globalUniforms.globalTransparent;
        return globalUniforms;
    }
    createIcons(refObj) {
        const material = new ViewerPointsMaterial({
            size: refObj.size,
            map: this.iconsAtlas,
            transparent: true
        }, this.getGlobalUniformsWithoutOpacity());
        material.depthTest = false;
        material.depthWrite = false;
        const pointsObject = new RaycastablePoints(this._camera, this._container, refObj.size, material);
        this.add(pointsObject);
        this.icons = pointsObject;
    }
    createBadges(refObj) {
        const material = new ViewerPointsMaterial({
            size: 16,
            map: this.badgeTextureAtlas,
            offset: new Vector2(0, refObj.size * 1.4),
            transparent: true
        }, this.getGlobalUniformsWithoutOpacity());
        material.depthTest = false;
        material.depthWrite = false;
        const geometry = new BufferGeometry();
        const pointsObject = new Points(geometry, material);
        this.add(pointsObject);
        this.badges = pointsObject;
    }
    fillIconUVs(uvs) {
        for (let i = 0; i < this._clusterer.clustersCount; i++) {
            const icon = this._clusterer.getCluster(i).mainIcon;
            const iconIndex = this.iconPaths.indexOf(icon.iconPath);
            const io = i * 4;
            uvs[io] = iconIndex / this.iconPaths.length;
            uvs[io + 1] = 0;
            uvs[io + 2] = (iconIndex + 1) / this.iconPaths.length;
            uvs[io + 3] = 1;
        }
    }
    getCluster(index) {
        return this._clusterer.getCluster(index);
    }
    updateGeometry(data) {
        const length = data.length;
        const iconsGeometry = this.icons.geometry;
        const iconsPositions = createGeometryAttribute(iconsGeometry, "position", Math.min(data.length, 500), 3, Float32Array).array;
        const clusterer = this._clusterer;
        clusterer.reset(iconsPositions);
        for (let i = 0; i < length; i++)
            clusterer.addPoint(data[i], this.position);
        {
            const posAttr = iconsGeometry.getAttribute("position");
            const uvAttr = createGeometryAttribute(iconsGeometry, "pointUv", clusterer.clustersCount, 4, Float32Array);
            this.fillIconUVs(uvAttr.array);
            posAttr.count = clusterer.clustersCount;
            posAttr.updateRange.count = clusterer.clustersCount * 3;
            posAttr.needsUpdate = true;
            uvAttr.count = clusterer.clustersCount;
            uvAttr.updateRange.count = clusterer.clustersCount * 4;
            uvAttr.needsUpdate = true;
            iconsGeometry.computeBoundingSphere();
            iconsGeometry.computeBoundingBox();
        }
        {
            const badgesGeometry = this.badges.geometry;
            const posAttr = createGeometryAttribute(badgesGeometry, "position", clusterer.clustersCount, 3, Float32Array);
            const uvAttr = createGeometryAttribute(badgesGeometry, "pointUv", clusterer.clustersCount, 4, Float32Array);
            const badgeCount = clusterer.fillBadgeAttributes(posAttr.array, uvAttr.array, this.badgeAtlasSize);
            posAttr.count = badgeCount;
            posAttr.updateRange.count = badgeCount * 3;
            posAttr.needsUpdate = true;
            uvAttr.count = badgeCount;
            uvAttr.updateRange.count = badgeCount * 4;
            uvAttr.needsUpdate = true;
        }
    }
    ;
}
//# sourceMappingURL=PointIconBatch.js.map