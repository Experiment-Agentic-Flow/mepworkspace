import { IntegratedDistributor } from "../models/admin-assist-service/responses/integrated-distributor.model";
import { IntegratedDistributorsFilters } from "../models/admin-assist-service/responses/integrated-distributors-filter.model";
import { IntegratedDistributorsFilterHelper } from "./integrated-distributors-filter-helper.util";

describe('IntegratedDistributorsFilterHelper', () => {
  const mockDistributors = [
    { 
      companyName: 'Central Supply', 
      companyId: 12345 
    } as IntegratedDistributor,
    { 
      companyName: 'Global Parts', 
      companyId: 67890 
    } as IntegratedDistributor,
    { 
      companyName: 'Industrial Tech', 
      companyId: 54321 
    } as IntegratedDistributor
  ];

  describe('filter()', () => {
    [null, undefined].forEach((value) => {
      it(`should return an empty array if distributors list is ${value}`, () => {
        const result = IntegratedDistributorsFilterHelper.filter(value as any, { companyFilter: 'test' });
        expect(result).toEqual([]);
      });

      it(`should return all distributors if filters are ${value}`, () => {
        const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, value as any);
        expect(result).toEqual(mockDistributors);
      });
    });

    it('should filter distributors by company name (case-insensitive)', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: 'CENTRAL' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Central Supply');
    });

    it('should filter distributors by company ID', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: '67890' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Global Parts');
    });

    it('should return distributors that match a partial company name', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: 'tr' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result.length).toBe(2);
      expect(result).toContain(mockDistributors[0]);
      expect(result).toContain(mockDistributors[2]);
    });

    it('should handle whitespace in the filter term', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: '  tech  ' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Industrial Tech');
    });

    it('should return an empty array if no matches are found', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: 'NonExistent' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result.length).toBe(0);
    });

    it('should return all distributors if the companyFilter term is empty', () => {
      const filters: IntegratedDistributorsFilters = { companyFilter: '' };
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);
      
      expect(result).toEqual(mockDistributors);
    });
  });
});