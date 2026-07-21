import { EstimateFilterValuesProvider } from './estimate-filter-values-provider';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate } from '../../../data/estimate';
import { EstimateDataSource } from '../../../data/estimate-data-source';
import { FilterByValueValue } from './filter-by-value-value';

describe('EstimateFilterValuesProvider', () => {
  describe('getValues', () => {
    it('getValues', () => {
      // COVERAGE_ONLY
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const units = new Array<UnitDto>();
      const unit = new UnitDto();
      unit.code = 'sqft';
      units.push(unit);

      const subject = new EstimateFilterValuesProvider(estimate, units);
      let values = subject.getValues('takeoffUnit');
      expect(values).toBeDefined();

      // TODO: More
      values = subject.getValues('costItemsByCode.Image.unit');
      expect(values).toBeDefined();

      // Mock est has Division, Major and Minor types
      values = subject.getValues('wbsItemsByCode.Division.code');
      expect(values).toBeDefined();

      values = subject.getValues('Material.Image.code');
      expect(values).toBeDefined();

      values = subject.getValues('wbsItemsByCode.Task.code');
      expect(values).toBeDefined();

      values = subject.getValues('wbsItemsByCode.Image.id');
      expect(values).toBeDefined();
    });
  });

  describe('when fieldName is takeoffUnit', () => {
    it('should return one FilterByValueValue per unit with matching key and value when units are provided', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const units: UnitDto[] = [
        Object.assign(new UnitDto(), { code: 'sqft' }),
        Object.assign(new UnitDto(), { code: 'lf' }),
      ];
      const subject = new EstimateFilterValuesProvider(estimate, units);

      const values = subject.getValues('takeoffUnit');

      expect(values.length).toBe(2);
      expect(values[0]).toEqual(expect.objectContaining<FilterByValueValue>({ key: 'sqft', value: 'sqft' }));
      expect(values[1]).toEqual(expect.objectContaining<FilterByValueValue>({ key: 'lf', value: 'lf' }));
    });

    it('should return an empty array when units list is empty', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new EstimateFilterValuesProvider(estimate, []);

      const values = subject.getValues('takeoffUnit');

      expect(values).toEqual([]);
    });
  });

  describe('when fieldName matches costItemsByCode unit pattern', () => {
    it('should return the units list when the fieldName is a cost item unit field', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const units: UnitDto[] = [Object.assign(new UnitDto(), { code: 'sqft' })];
      const subject = new EstimateFilterValuesProvider(estimate, units);

      const values = subject.getValues('costItemsByCode.Material.unit');

      expect(values.length).toBe(1);
      expect(values[0]).toEqual(expect.objectContaining<FilterByValueValue>({ key: 'sqft', value: 'sqft' }));
    });
  });

  describe('when fieldName matches a wbsItemsByCode pattern for an existing wbs type', () => {
    it('should return FilterByValueValue entries for each wbs item in that type when the wbs type exists', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new EstimateFilterValuesProvider(estimate, []);

      const values = subject.getValues('wbsItemsByCode.Division.code');

      expect(values.length).toBeGreaterThan(0);
      values.forEach((v) => {
        expect(v instanceof FilterByValueValue).toBe(true);
        expect(typeof v.key).toBe('string');
        expect(v.key.length).toBeGreaterThan(0);
        expect(v.value).toBe(v.key);
      });
    });

    it('should include the Division wbs item codes from the mock estimate', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new EstimateFilterValuesProvider(estimate, []);

      const values = subject.getValues('wbsItemsByCode.Division.code');
      const keys = values.map((v) => v.key);

      expect(keys).toContain('000000');
      expect(keys).toContain('010000');
      expect(keys).toContain('020000');
    });
  });

  describe('when fieldName does not match any special pattern', () => {
    it('should return FilterByValueValue entries derived from estimateItems when fieldName is unrecognized', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new EstimateFilterValuesProvider(estimate, []);

      const values = subject.getValues('description');

      expect(Array.isArray(values)).toBe(true);
      values.forEach((v) => {
        expect(v instanceof FilterByValueValue).toBe(true);
        expect(v.key).toBeTruthy();
      });
    });
  });
});
