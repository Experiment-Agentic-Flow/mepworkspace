import { expect } from "chai";
import { Utils } from "./Utils";
import { Box3, Plane, Vector3 } from "./ThreeMath";
describe("Utils", () => {
    it("Planes box intersection", () => {
        const box = new Box3(new Vector3(0, 0, 0), new Vector3(1, 1, 1));
        let plane = new Plane(new Vector3(1, 0, 0), 0);
        expect(Utils.planesContainBox([plane], box)).to.be.true;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 0);
        expect(Utils.planesContainBox([plane], box)).to.be.false;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(1, 0, 0), 1);
        expect(Utils.planesContainBox([plane], box)).to.be.true;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 2);
        expect(Utils.planesContainBox([plane], box)).to.be.true;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 1);
        expect(Utils.planesContainBox([plane], box)).to.be.true;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(1, 0, 0), -0.5);
        expect(Utils.planesContainBox([plane], box)).to.be.false;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
        plane = new Plane(new Vector3(-1, 0, 0), 0.5);
        expect(Utils.planesContainBox([plane], box)).to.be.false;
        expect(Utils.planesIntersectBox([plane], box)).to.be.true;
    });
});
//# sourceMappingURL=Utils.spec.js.map