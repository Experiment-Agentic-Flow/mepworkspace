import { Vector2, Vector3 } from "three";
export class PointIconClusterer {
    constructor(camera, container) {
        this.camera = camera;
        this.container = container;
        this._clusters = [];
        this.tmpPosition = new Vector3();
        this.tmpScreenPosition = new Vector3();
        this.clusterRadius = 120;
    }
    get clustersCount() {
        return this._clustersCount;
    }
    addPoint(point, parentPosition) {
        this.tmpPosition.x = point.position.x;
        this.tmpPosition.y = point.position.y;
        this.tmpPosition.z = point.position.z;
        this.tmpScreenPosition.copy(this.tmpPosition);
        this.tmpPosition.sub(parentPosition);
        this.tmpScreenPosition.project(this.camera.value);
        this.tmpScreenPosition.x = (1 + this.tmpScreenPosition.x) * this.container.clientWidth * 0.5;
        this.tmpScreenPosition.y = (1 - this.tmpScreenPosition.y) * this.container.clientHeight * 0.5;
        if (this.tmpScreenPosition.x < 0 || this.tmpScreenPosition.x > this.container.clientWidth || this.tmpScreenPosition.y < 0 || this.tmpScreenPosition.y > this.container.clientHeight)
            return;
        let cluster = this.findClosestCluster(this.tmpScreenPosition);
        if (cluster) {
            cluster.add(point.id, this.tmpPosition, this.tmpScreenPosition);
        }
        else if (this.positions.length >= (this._clustersCount + 1) * 3) {
            if (this._clusters.length > this._clustersCount)
                cluster = this._clusters[this._clustersCount];
            else {
                cluster = new PointIconCluster(this._clustersCount);
                this._clusters.push(cluster);
            }
            cluster.reset(point, this.positions, this.tmpPosition, this.tmpScreenPosition);
            this._clustersCount++;
        }
    }
    findClosestCluster(screenPosition) {
        if (this._clustersCount === 0)
            return null;
        function distance(a, b) {
            return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
        }
        let closest;
        let prev = null;
        for (let i = 0; i < this._clustersCount; i++) {
            const cluster = this._clusters[i];
            const prevD = prev ? distance(prev.screenPosition, screenPosition) : 999999;
            const currD = distance(cluster.screenPosition, screenPosition);
            if (prevD < this.clusterRadius || currD < this.clusterRadius)
                closest = currD < prevD && currD < this.clusterRadius ? cluster : prev;
            prev = cluster;
        }
        return closest;
    }
    fillBadgeAttributes(positions, uvs, atlasSize) {
        let index = 0;
        const badgeSize = 1 / atlasSize;
        for (let i = 0; i < this.clustersCount; i++) {
            const c = this._clusters[i];
            if (c.iconsCount > 1) {
                const ip = index * 3;
                positions[ip] = c.x;
                positions[ip + 1] = c.y;
                positions[ip + 2] = c.z;
                const io = index * 4;
                uvs[io] = Math.min(c.iconsCount, atlasSize - 1) * badgeSize;
                uvs[io + 1] = 0;
                uvs[io + 2] = uvs[io] + badgeSize;
                uvs[io + 3] = 1;
                index++;
            }
        }
        return index;
    }
    getCluster(index) {
        return this._clusters[index];
    }
    reset(positions) {
        this._clustersCount = 0;
        this.positions = positions;
    }
}
export class PointIconCluster {
    constructor(i) {
        this.iconsCount = 1;
        this.iconIds = [];
        this._screenPosition = new Vector2();
        this.index = i * 3;
    }
    get screenPosition() {
        return this._screenPosition;
    }
    reset(mainIcon, positions, worldPosition, screenPosition) {
        this.positions = positions;
        this.iconsCount = 1;
        this.iconIds = [mainIcon.id];
        this._screenPosition.x = screenPosition.x;
        this._screenPosition.y = screenPosition.y;
        this.x = worldPosition.x;
        this.y = worldPosition.y;
        this.z = worldPosition.z;
        this.mainIcon = mainIcon;
    }
    add(clusteredIconId, worldPosition, screenPosition) {
        this.x = (this.x * this.iconsCount + worldPosition.x) / (this.iconsCount + 1);
        this.y = (this.y * this.iconsCount + worldPosition.y) / (this.iconsCount + 1);
        this.z = (this.z * this.iconsCount + worldPosition.z) / (this.iconsCount + 1);
        this._screenPosition.x = (this._screenPosition.x * this.iconsCount + screenPosition.x) / (this.iconsCount + 1);
        this._screenPosition.y = (this._screenPosition.y * this.iconsCount + screenPosition.y) / (this.iconsCount + 1);
        this.iconIds.push(clusteredIconId);
        this.iconsCount++;
    }
    set x(v) { this.positions[this.index] = v; }
    get x() { return this.positions[this.index]; }
    set y(v) { this.positions[this.index + 1] = v; }
    get y() { return this.positions[this.index + 1]; }
    set z(v) { this.positions[this.index + 2] = v; }
    get z() { return this.positions[this.index + 2]; }
}
//# sourceMappingURL=PointIconClusterer.js.map