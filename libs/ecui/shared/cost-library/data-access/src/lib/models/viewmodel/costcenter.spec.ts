import { CostCenterDto } from "../dto/costlibraries/costcenter";
import { CostCenter } from "./costcenter";

describe("CostCenter", () => {
  describe("fromDto", () => {
    it("should map dto fields to a CostCenter instance when dto has all fields populated", () => {
      const dto = new CostCenterDto();
      dto.id = "cc-1";
      dto.libraryId = "lib-1";
      dto.name = "Center A";

      const costCenter = CostCenter.fromDto(dto);

      expect(costCenter).toBeInstanceOf(CostCenter);
      expect(costCenter.id).toBe("cc-1");
      expect(costCenter.libraryId).toBe("lib-1");
      expect(costCenter.name).toBe("Center A");
      expect(costCenter.order).toBeUndefined();
    });
  });

  describe("removeCostCenterFromCostKey", () => {
    it("should return the base segment when key contains a cost center token separated by @", () => {
      const key = "BASE@cc-1";

      const result = CostCenter.removeCostCenterFromCostKey(key);

      expect(result).toBe("BASE");
    });

    it("should return full key when no cost center token is present", () => {
      const key = "BASE";

      const result = CostCenter.removeCostCenterFromCostKey(key);

      expect(result).toBe("BASE");
    });

    it("should return only the first segment when key contains multiple @ separators", () => {
      const key = "BASE@cc-1@extra";

      const result = CostCenter.removeCostCenterFromCostKey(key);

      expect(result).toBe("BASE");
    });
  });
});
