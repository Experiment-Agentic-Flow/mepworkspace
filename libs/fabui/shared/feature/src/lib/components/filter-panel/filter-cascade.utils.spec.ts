import { applyFiltersExcept, countByAccessor, uniqueValuesByAccessor, FilterAccessorMap } from './filter-cascade.utils';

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

  it('returns sorted unique values by accessor', () => {
    const values = uniqueValuesByAccessor(items, (item) => item.owner);
    expect(values).toEqual(['a', 'b']);
  });
});
