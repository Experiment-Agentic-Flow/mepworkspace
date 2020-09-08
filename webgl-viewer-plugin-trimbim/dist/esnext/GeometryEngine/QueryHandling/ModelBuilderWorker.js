import { Box3 } from "../ThreeMath";
export class ModelBuilderWorker {
    constructor(modelId, cm, im, geom, lodManager, model) {
        this.modelId = modelId;
        this.cm = cm;
        this.im = im;
        this.geom = geom;
        this.lodManager = lodManager;
        this.model = model;
        this.enabled = true;
        this.clustersProcessedForCurrentCamera = 0;
        this.updateFinishedSent = false;
        this.geometry = model.geometry();
        this.startGeometryUpdateLoop();
    }
    buildGeometryForCamera(frustum, position) {
        this.setCameraForGeometryUpdate(frustum, position);
    }
    startGeometryUpdateLoop() {
        const aabb = new Box3();
        let index = 0;
        // use setTimeout instead of normal loop to allow messages to be received in the middle
        const processClusters = () => {
            if (this.clustersProcessedForCurrentCamera < this.cm.clusterLUT.size && this.cameraPosition) {
                const clusters = Array.from(this.cm.clusterLUT.values());
                const start = performance.now();
                for (let i = 0; i < clusters.length && performance.now() - start < 4; i++) {
                    const cluster = clusters[index];
                    aabb.min.set(cluster.min[0], cluster.min[1], cluster.min[2]);
                    aabb.max.set(cluster.max[0], cluster.max[1], cluster.max[2]);
                    if (this.cameraFrustum.intersectsBox(aabb))
                        cluster.buildGeometry(this.getLodLevel(this.cameraPosition, aabb));
                    else
                        cluster.removeGeometry();
                    index++;
                    if (index >= clusters.length)
                        index = 0;
                    this.clustersProcessedForCurrentCamera++;
                }
            }
            if (this.clustersProcessedForCurrentCamera >= this.cm.clusterLUT.size && !this.updateFinishedSent) {
                this.cm.messenger.send({ actionType: 3 /* UPDATE_FINISHED */, modelId: this.modelId });
                this.updateFinishedSent = true;
            }
            if (this.enabled)
                setTimeout(processClusters, this.clustersProcessedForCurrentCamera <= this.cm.clusterLUT.size ? 0 : 100);
        };
        processClusters();
    }
    forceUpdate() {
        this.updateFinishedSent = false;
        this.clustersProcessedForCurrentCamera = 0;
    }
    dispose() {
        this.enabled = false;
    }
    setCameraForGeometryUpdate(frustum, position) {
        this.cameraFrustum = frustum;
        this.cameraPosition = position;
        this.updateFinishedSent = false;
        this.clustersProcessedForCurrentCamera = 0;
    }
    getLodLevel(loc, aabb) {
        const distance = aabb.distanceToPoint(loc);
        return this.lodManager.getLevel(distance);
    }
}
//# sourceMappingURL=ModelBuilderWorker.js.map