import { CostCenterDto } from "../dto/costlibraries/costcenter";
import { CostCenter } from "./costcenter";

describe("CostCenter", () => {
  describe("fromDto", () => {
    it("should create from dto", () => {
      const dto = new CostCenterDto();
      dto.id = "cc-1";
      dto.libraryId = "lib-1";
      dto.name = "Center A";

      const costCenter = CostCenter.fromDto(dto);

      expect(costCenter.id).toBe("cc-1");
      expect(costCenter.libraryId).toBe("lib-1");
      expect(costCenter.name).toBe("Center A");
      expect(costCenter.order).toBeUndefined();
    });
  });

  describe("removeCostCenterFromCostKey", () => {
    it("should remove cost center from cost key", () => {
      const key = "BASE@cc-1";

      const result = CostCenter.removeCostCenterFromCostKey(key);

      expect(result).toBe("BASE");
    });

    it("should return full key when cost center token is missing", () => {
      const key = "BASE";

      const result = CostCenter.removeCostCenterFromCostKey(key);

      expect(result).toBe("BASE");
    });
  });
});
