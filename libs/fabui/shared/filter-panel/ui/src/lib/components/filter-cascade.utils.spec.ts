import { applyFiltersExcept, countByAccessor, FilterAccessorMap, FilterSelectionState } from './filter-cascade.utils';

interface TestItem {
  status?: string;
  priority?: string;
  owner?: string;
}

describe('filter-cascade.utils', () => {
  const items: TestItem[] = [
    { status: 'active', priority: 'high', owner: 'a' },
    { status: 'planning', priority: 'low', owner: 'b' },
    { status: 'active', priority: 'low', owner: 'a' },
    { status: 'completed', priority: 'high' },
  ];

  const accessors: FilterAccessorMap<TestItem> = {
    status: (item) => item.status,
    priority: (item) => item.priority,
    owner: (item) => item.owner,
  };

  it('applies all filters except the excluded section', () => {
    const state = {
      status: ['active'],
      priority: ['low'],
      owner: ['a'],
    };

    const excludingStatus = applyFiltersExcept(items, state, accessors, 'status');
    expect(excludingStatus).toHaveLength(1);
    expect(excludingStatus[0]).toEqual({ status: 'active', priority: 'low', owner: 'a' });

    const excludingPriority = applyFiltersExcept(items, state, accessors, 'priority');
    expect(excludingPriority).toHaveLength(2);
    expect(excludingPriority).toEqual([
      { status: 'active', priority: 'high', owner: 'a' },
      { status: 'active', priority: 'low', owner: 'a' },
    ]);
  });

  it('ignores empty selections for sections', () => {
    const state = {
      status: [],
      priority: ['high'],
      owner: [],
    };

    const result = applyFiltersExcept(items, state, accessors, 'status');
    expect(result).toHaveLength(2);
    expect(result.map((item) => item.priority)).toEqual(['high', 'high']);
  });

  it('counts values by accessor and skips empty values', () => {
    const counts = countByAccessor(items, (item) => item.status);
    expect(counts).toEqual({
      active: 2,
      planning: 1,
      completed: 1,
    });
  });

  it('excludes items whose accessor value is undefined when the filter is active', () => {
    // items[3] has no owner; only owner filter is active so all items reach the owner check
    const state: FilterSelectionState = { status: [], priority: [], owner: ['a'] };
    const result = applyFiltersExcept(items, state, accessors, 'status');
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.owner === 'a')).toBe(true);
  });

  it('counts items with null accessor values under the empty-string key', () => {
    // Use ?? null so undefined properties are returned as null, exercising the null path in normalizeFilterValue
    const mixedItems: TestItem[] = [{ status: 'active' }, {}, {}];
    const counts = countByAccessor(mixedItems, (item) => item.status ?? null);
    expect(counts).toEqual({ active: 1, '': 2 });
  });

  it('treats sections absent from state as having no selection', () => {
    const partialState: FilterSelectionState = { status: ['active'] };
    const result = applyFiltersExcept(items, partialState, accessors, 'owner');
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.status === 'active')).toBe(true);
  });
});
