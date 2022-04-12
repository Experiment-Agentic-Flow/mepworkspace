import { expect } from "chai";
import { Box3, Ray, Vector3 } from "three";
import { distanceSqRayToBox } from "./PickManager";
describe("PickManager", () => {
    it("Distance ray to box", () => {
        const target = new Vector3();
        let box = new Box3(new Vector3(0, 0, 0), new Vector3(10, 10, 10));
        let ray = new Ray(new Vector3(-10, 5, 5), new Vector3(1, 0, 0));
        // TODO: intersecting ray-box not implemented
        // expect(distanceSqRayToBox(ray, box, target)).eq(0);
        // expect(target).eql(new Vector3(0, 5, 5));
        box = new Box3(new Vector3(0, 0, 0), new Vector3(10, 10, 10));
        ray = new Ray(new Vector3(-10, -10, -10), new Vector3(1, 0, 0));
        expect(distanceSqRayToBox(ray, box, target)).eq(200);
        expect(target).eql(new Vector3(0, -10, -10));
    });
});
//# sourceMappingURL=PickManager.spec.js.map