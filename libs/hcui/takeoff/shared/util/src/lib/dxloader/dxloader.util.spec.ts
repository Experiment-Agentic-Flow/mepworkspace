import { LoadOptions } from 'devextreme/data';
import { buildDxQueryParams } from './dxloader.util';

describe('buildDxQueryParams', () => {
  it('should return empty object when LoadOptions is empty', () => {
    const loadOptions: LoadOptions<any> = {};

    const result = buildDxQueryParams(loadOptions);

    expect(result).toEqual({});
  });

  describe('skip parameter', () => {
    it('should include skip when provided', () => {
      const loadOptions: LoadOptions<any> = { skip: 10 };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ skip: 10 });
    });

    it('should include skip when it is 0', () => {
      const loadOptions: LoadOptions<any> = { skip: 0 };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ skip: 0 });
    });

    it('should not include skip when it is null', () => {
      const loadOptions: LoadOptions<any> = { skip: null };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });

    it('should not include skip when it is undefined', () => {
      const loadOptions: LoadOptions<any> = { skip: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('take parameter', () => {
    it('should include take when provided', () => {
      const loadOptions: LoadOptions<any> = { take: 20 };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ take: 20 });
    });

    it('should include take when it is 0', () => {
      const loadOptions: LoadOptions<any> = { take: 0 };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ take: 0 });
    });

    it('should not include take when it is null', () => {
      const loadOptions: LoadOptions<any> = { take: null };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });

    it('should not include take when it is undefined', () => {
      const loadOptions: LoadOptions<any> = { take: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('sort parameter', () => {
    it('should include stringified sort when provided', () => {
      const loadOptions: LoadOptions<any> = { sort: [{ selector: 'name', desc: false }] };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ sort: JSON.stringify([{ selector: 'name', desc: false }]) });
    });

    it('should handle multiple sort descriptors', () => {
      const loadOptions: LoadOptions<any> = {
        sort: [
          { selector: 'name', desc: false },
          { selector: 'date', desc: true },
        ],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        sort: JSON.stringify([
          { selector: 'name', desc: false },
          { selector: 'date', desc: true },
        ]),
      });
    });

    it('should not include sort when it is falsy', () => {
      const loadOptions: LoadOptions<any> = { sort: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('filter parameter', () => {
    it('should include stringified filter when provided', () => {
      const loadOptions: LoadOptions<any> = { filter: ['name', '=', 'John'] };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ filter: JSON.stringify(['name', '=', 'John']) });
    });

    it('should handle complex nested filters', () => {
      const loadOptions: LoadOptions<any> = {
        filter: [['name', 'contains', 'John'], 'and', ['age', '>', 18]],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        filter: JSON.stringify([['name', 'contains', 'John'], 'and', ['age', '>', 18]]),
      });
    });

    it('should not include filter when it is falsy', () => {
      const loadOptions: LoadOptions<any> = { filter: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('group parameter', () => {
    it('should include stringified group when provided', () => {
      const loadOptions: LoadOptions<any> = { group: [{ selector: 'category', isExpanded: false }] };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({ group: JSON.stringify([{ selector: 'category', isExpanded: false }]) });
    });

    it('should handle multiple group descriptors', () => {
      const loadOptions: LoadOptions<any> = {
        group: [
          { selector: 'category', isExpanded: false },
          { selector: 'subcategory', isExpanded: true },
        ],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        group: JSON.stringify([
          { selector: 'category', isExpanded: false },
          { selector: 'subcategory', isExpanded: true },
        ]),
      });
    });

    it('should not include group when it is falsy', () => {
      const loadOptions: LoadOptions<any> = { group: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('totalSummary parameter', () => {
    it('should include stringified totalSummary when provided', () => {
      const loadOptions: LoadOptions<any> = {
        totalSummary: [{ selector: 'amount', summaryType: 'sum' }],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        totalSummary: JSON.stringify([{ selector: 'amount', summaryType: 'sum' }]),
      });
    });

    it('should handle multiple summary descriptors', () => {
      const loadOptions: LoadOptions<any> = {
        totalSummary: [
          { selector: 'amount', summaryType: 'sum' },
          { selector: 'count', summaryType: 'count' },
        ],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        totalSummary: JSON.stringify([
          { selector: 'amount', summaryType: 'sum' },
          { selector: 'count', summaryType: 'count' },
        ]),
      });
    });

    it('should not include totalSummary when it is falsy', () => {
      const loadOptions: LoadOptions<any> = { totalSummary: undefined };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({});
    });
  });

  describe('combined parameters', () => {
    it('should include all provided parameters', () => {
      const loadOptions: LoadOptions<any> = {
        skip: 10,
        take: 20,
        sort: [{ selector: 'name', desc: false }],
        filter: ['status', '=', 'active'],
        group: [{ selector: 'category', isExpanded: false }],
        totalSummary: [{ selector: 'amount', summaryType: 'sum' }],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        skip: 10,
        take: 20,
        sort: JSON.stringify([{ selector: 'name', desc: false }]),
        filter: JSON.stringify(['status', '=', 'active']),
        group: JSON.stringify([{ selector: 'category', isExpanded: false }]),
        totalSummary: JSON.stringify([{ selector: 'amount', summaryType: 'sum' }]),
      });
    });

    it('should only include subset of parameters when others are missing', () => {
      const loadOptions: LoadOptions<any> = {
        skip: 5,
        take: 10,
        filter: ['active', '=', true],
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        skip: 5,
        take: 10,
        filter: JSON.stringify(['active', '=', true]),
      });
    });

    it('should exclude client-only properties', () => {
      const loadOptions: LoadOptions<any> = {
        skip: 0,
        take: 10,
        requireTotalCount: true,
        userData: { customField: 'value' },
        searchExpr: 'name',
        searchOperation: 'contains',
        searchValue: 'test',
      };

      const result = buildDxQueryParams(loadOptions);

      expect(result).toEqual({
        skip: 0,
        take: 10,
      });
      expect(result).not.toHaveProperty('requireTotalCount');
      expect(result).not.toHaveProperty('userData');
      expect(result).not.toHaveProperty('searchExpr');
      expect(result).not.toHaveProperty('searchOperation');
      expect(result).not.toHaveProperty('searchValue');
    });
  });
});
