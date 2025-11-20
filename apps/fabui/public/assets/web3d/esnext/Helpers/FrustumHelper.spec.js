import { expect } from "chai";
import { Box3, Plane, Vector3 } from "three";
import { FrustumHelper } from "./FrustumHelper.js";
describe("FrustumHelper", () => {
    it("Planes box intersection", () => {
        const box = new Box3(new Vector3(0, 0, 0), new Vector3(1, 1, 1));
        let plane = new Plane(new Vector3(1, 0, 0), 0);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.true;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 0);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.false;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(1, 0, 0), 1);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.true;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 2);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.true;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 1);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.true;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(1, 0, 0), -0.5);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.false;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 0.5);
        expect(FrustumHelper.planesContainBox([plane], box)).to.be.false;
        expect(FrustumHelper.planesIntersectBox([plane], box)).to.be.true;
    });
});
//# sourceMappingURL=FrustumHelper.spec.js.map