import { ClusterManager } from "./ClusterManager";
import { getTestModel } from "./ModelLoading.spec";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";
import { expect } from "chai";
import { LodManager } from "./LodManager";

describe("ClusterManager", () => {
    let manager: ClusterManager;
    let im: InstanceManager;
    let geom: GeometryManager;
    let model: any;
    let allIds: number[];
    const lodManager = new LodManager();

    before(async () => {
        model = await getTestModel();
        im = new InstanceManager(model);

        geom = new GeometryManager("", model, im, lodManager);

        allIds = [];
        for (let i = 0; i < 23; i++) {
            allIds.push(i);
        }
    });

    const mockState = {
        isVisible: () => true,
        isSelected: () => false
    };

    beforeEach(() => {
        manager = new ClusterManager("", model, im, geom, lodManager, mockState as any, []);
    });

    afterEach(() => {
        manager.dispose();
    });

    it("should sort objects into clusters", () => {
        expect(manager.clusterLUT.size).to.equal(2);
    });

    it("should change materials on objects", () => {
        const newMaterial = 4;

        manager.setMaterial(allIds, newMaterial);
        expect(manager.clusterLUT.size).to.equal(newMaterial);

        let newIds: number[] = [];
        for (const cluster of manager.clusterLUT.values()) {
            for (let lodLevel = 0; lodLevel < lodManager.getLevelsCount(); lodLevel++) {
                newIds = cluster.getBatches(lodLevel).reduce(gatherInstances, newIds);
            }
        }

        //Check that we still have all ids
        expect(newIds.sort(sortIntegers)).to.deep.equal(allIds.sort(sortIntegers));
    });

    it("should reset materials by id", () => {
        const newMaterial = 12;

        manager.setMaterial(allIds, newMaterial);
        manager.resetMaterials(allIds);

        let newIds: number[] = [];
        for (const cluster of manager.clusterLUT.values()) {
            for (let lodLevel = 0; lodLevel < lodManager.getLevelsCount(); lodLevel++) {
                newIds = cluster.getBatches(lodLevel).reduce(gatherInstances, newIds);
            }
        }

        expect(newIds.sort(sortIntegers)).to.deep.equal(allIds.sort(sortIntegers));
    });

    const gatherInstances = (prev: any, curr: any) => prev.concat(curr.instances);

    const sortIntegers = (a: number, b: number) => a - b;
});
