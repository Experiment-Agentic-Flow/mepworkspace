import { expect } from "chai";
import { meshToAdjacencyList } from "./common-utils.js";
describe("common-utils", () => {
    it("meshToAdjacencyList()", () => {
        const indices = new Uint32Array([
            3, 4, 5,
            2, 1, 3,
            8, 9, 6,
            9, 10, 6,
            4, 7, 8,
            1, 4, 3,
            4, 8, 5,
            7, 9, 8,
            10, 11, 6,
            0, 1, 2,
            8, 6, 5
        ]);
        const expectedNeighbours = [
            [5, 6],
            [5, 9],
            [3, 7, 10],
            [2, 8],
            [6, 7],
            [0, 1],
            [0, 4, 10],
            [2, 4],
            [3],
            [1],
            [2, 6]
        ];
        const triangleCount = indices.length / 3;
        const adjacencyList = meshToAdjacencyList(indices);
        for (let i = 0; i < triangleCount; ++i) {
            const neighbours = new Set([
                adjacencyList[3 * i],
                adjacencyList[3 * i + 1],
                adjacencyList[3 * i + 2]
            ].filter(n => n !== i));
            const expected = expectedNeighbours[i];
            expect(neighbours.size).to.equal(expected.length);
            for (const n of expected)
                expect(neighbours.has(n)).to.be.true;
        }
    });
});
//# sourceMappingURL=common-utils.spec.js.map