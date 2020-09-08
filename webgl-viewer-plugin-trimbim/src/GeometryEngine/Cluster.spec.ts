import { GeometryCluster } from "./BatchCluster";
import { expect } from "chai";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";
import { getTestModel } from "./ModelLoading.spec";
import { LodManager } from "./LodManager";

describe("Cluster", () => {
    let cluster: GeometryCluster;
    let im: InstanceManager;
    let geom: GeometryManager;
    let model;
    const lodManager = new LodManager();

    before(async () => {
        model = await getTestModel();
        im = new InstanceManager(model);

        geom = new GeometryManager("", model, im, lodManager);
        cluster = new GeometryCluster("", new Int32Array([10, 10, 10, 1, 2]), im, geom, null, lodManager);
    });

    it("should initialize correctly", () => {
        expect(cluster.materialId).to.equal(1);
        expect(cluster.type).to.equal(2);
    });
});
