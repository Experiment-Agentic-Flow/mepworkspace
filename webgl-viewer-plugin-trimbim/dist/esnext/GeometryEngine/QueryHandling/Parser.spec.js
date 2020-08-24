import * as Parser from "./Parser";
describe("Parser", () => {
    it("parses filter", function () {
        const result = Parser.parse({
            $and: [{ "CalculatedGeometryValues.Volume": { $lt: 30 } }]
        });
    });
    it("parses hierarchy", function () {
        const result = Parser.parseHierarchy({
            $and: [{ entityId: 0, scope: "descendants", hierarchyType: "Any" }]
        });
    });
    it("parses product", function () {
        const result = Parser.parse({
            "objectType": "Ikea Bord"
        });
    });
    it("parses product", function () {
        const result = Parser.parse({
            "class": "IFCSPACE"
        });
    });
});
//# sourceMappingURL=Parser.spec.js.map