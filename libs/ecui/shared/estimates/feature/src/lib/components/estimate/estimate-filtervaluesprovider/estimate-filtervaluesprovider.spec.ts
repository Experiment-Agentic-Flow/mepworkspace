import { EstimateFilterValuesProvider } from './estimate-filter-values-provider';
import { UnitDto } from "@hcworkspace/ecui/shared/units/data-access";
import { Estimate } from '../../../data/estimate';
import { EstimateDataSource } from '../../../data/estimate-data-source';

describe('EstimateFilterValuesProvider', () => {
  describe('getValues', () => {
    it('getValues', () => { // COVERAGE_ONLY
      const estimate = new Estimate("@test", "test estimate");
      EstimateDataSource.buildMockEstimate(estimate);

      const units = new Array<UnitDto>();
      const unit = new UnitDto();
      unit.code = "sqft";
      units.push(unit);

      const subject = new EstimateFilterValuesProvider(estimate, units);
      let values = subject.getValues("takeoffUnit");
      expect(values).toBeDefined();

      // TODO: More
      values = subject.getValues("costItemsByCode.Image.unit");
      expect(values).toBeDefined();

      // Mock est has Division, Major and Minor types
      values = subject.getValues("wbsItemsByCode.Division.code");
      expect(values).toBeDefined();

      values = subject.getValues("Material.Image.code");
      expect(values).toBeDefined();

      values = subject.getValues("wbsItemsByCode.Task.code");
      expect(values).toBeDefined();

      values = subject.getValues("wbsItemsByCode.Image.id");
      expect(values).toBeDefined();
    });
  });
});
