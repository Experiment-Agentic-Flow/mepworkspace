import { AvailableFiltersPipe } from './available-filters.pipe';

describe('AvailableFiltersPipe', () => {
  let pipe: AvailableFiltersPipe;

  beforeEach(() => {
    pipe = new AvailableFiltersPipe();
  });

  const mockOptions = [
    { id: 'filter1', name: 'Filter 1' },
    { id: 'filter2', name: 'Filter 2' },
    { id: 'filter3', name: 'Filter 3' },
    { id: 'filter4', name: 'Filter 4' },
  ];

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return an empty array if allOptions is null/undefined', () => {
    expect(pipe.transform(null as any, [], '')).toEqual([]);
    expect(pipe.transform(undefined as any, [], '')).toEqual([]);
  });

  it('should return all options if allActiveFilters is null/undefined', () => {
    expect(pipe.transform(mockOptions, null as any, '')).toEqual(mockOptions);
  });

  it('should filter out options that are already taken by other filters', () => {
    const activeFilters = [{ id: 'filter1' }, { id: 'filter2' }];
    const currentId = 'none';

    const result = pipe.transform(mockOptions, activeFilters, currentId);

    expect(result.length).toBe(2);
    expect(result).toContain(mockOptions[2]);
    expect(result).toContain(mockOptions[3]);
    expect(result).not.toContain(mockOptions[0]);
  });

  it('should include the currentId even if it is in the takenIds list', () => {
    const activeFilters = [{ id: 'filter1' }, { id: 'filter2' }];
    const currentId = 'filter1';

    const result = pipe.transform(mockOptions, activeFilters, currentId);

    expect(result.length).toBe(3);
    expect(result).toContain(mockOptions[0]);
    expect(result).toContain(mockOptions[2]);
    expect(result).toContain(mockOptions[3]);
    expect(result).not.toContain(mockOptions[1]);
  });

  it('should return all options if no filters are active', () => {
    const result = pipe.transform(mockOptions, [], 'none');
    expect(result).toEqual(mockOptions);
  });

  it('should handle cases where active filters contain IDs not present in allOptions', () => {
    const activeFilters = [{ id: 'unknown_id' }];
    const result = pipe.transform(mockOptions, activeFilters, '');

    expect(result.length).toBe(4);
    expect(result).toEqual(mockOptions);
  });
});
