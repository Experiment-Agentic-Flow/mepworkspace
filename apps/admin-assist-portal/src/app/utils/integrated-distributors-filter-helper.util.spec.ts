import { IntegratedDistributor } from '../models/admin-assist-service/responses/integrated-distributor.model';
import { IntegratedDistributorsFilters } from '../models/admin-assist-service/responses/integrated-distributors-filter.model';
import { IntegratedDistributorsFilterHelper } from './integrated-distributors-filter-helper.util';

describe('IntegratedDistributorsFilterHelper', () => {
  const mockDistributors = [
    {
      companyName: 'Central Supply',
      companyId: 12345,
    } as IntegratedDistributor,
    {
      companyName: 'Global Parts',
      companyId: 67890,
      isIntegratedForPricing: true,
    } as IntegratedDistributor,
    {
      companyName: 'Industrial Tech',
      companyId: 54321,
      itemConfigurationLastProcessedDateTimeUtc: '2026-04-01',
    } as IntegratedDistributor,
  ];

  describe('filter()', () => {
    [null, undefined].forEach((value) => {
      it(`should return an empty array if distributors list is ${value}`, () => {
        const result = IntegratedDistributorsFilterHelper.filter(value as any, { generalCompanyFilter: 'test' });
        expect(result).toEqual([]);
      });

      it(`should return all distributors if filters are ${value}`, () => {
        const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, value as any);
        expect(result).toEqual(mockDistributors);
      });
    });

    it('should filter distributors by company name (case-insensitive)', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: 'CENTRAL' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Central Supply');
    });

    it('should filter distributors by company ID', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: '67890' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Global Parts');
    });

    it('should return distributors that match a partial company name', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: 'tr' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result.length).toBe(2);
      expect(result).toContain(mockDistributors[0]);
      expect(result).toContain(mockDistributors[2]);
    });

    it('should handle whitespace in the filter term', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: '  tech  ' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Industrial Tech');
    });

    it('should return an empty array if no matches are found', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: 'NonExistent' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result.length).toBe(0);
    });

    it('should return all distributors if the companyFilter term is empty', () => {
      const filters: Partial<IntegratedDistributorsFilters> = { generalCompanyFilter: '' };
      const result = IntegratedDistributorsFilterHelper.filter(
        mockDistributors,
        filters as IntegratedDistributorsFilters
      );

      expect(result).toEqual(mockDistributors);
    });

    it('should ignore filter keys that are null, undefined, or empty strings', () => {
      const filters = {
        companyName: '',
        isIntegratedForPricing: null,
        directConnectUrl: undefined,
        generalCompanyFilter: 'Global',
      } as any;

      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Global Parts');
    });

    it('should filter by string criteria', () => {
      const filters = { companyName: 'Supply' } as any;
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Central Supply');
    });

    it('should filter by number criteria', () => {
      const filters = { companyId: '54321' } as any;
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(1);
      expect(result[0].companyId).toBe(54321);
    });

    it('should filter by boolean criteria', () => {
      const filters = { isIntegratedForPricing: true } as any;
      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(1);
      expect(result[0].isIntegratedForPricing).toBe(true);
    });

    it('should filter by date range criteria', () => {
      const filters = {
        itemConfigurationLastProcessedDateTimeUtc: {
          startDate: new Date('2026-03-01'),
          endDate: new Date('2026-05-01'),
        },
      } as any;

      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(1);
      expect(result[0].companyName).toBe('Industrial Tech');
    });

    it('should return true for unknown types', () => {
      (IntegratedDistributorsFilters as any).types.companyId = 'unknown_type';
      const filters = { companyId: 'unknown' } as any;

      const result = IntegratedDistributorsFilterHelper.filter(mockDistributors, filters);

      expect(result.length).toBe(3);
    });
  });
});
