import { buildCascadingCheckboxSections, CascadingSectionDefinition } from './filter-section-builder.utils';
import { FilterAccessorMap } from './filter-cascade.utils';

interface Item {
  status: string;
  owner: string;
}

describe('buildCascadingCheckboxSections', () => {
  const items: Item[] = [
    { status: 'active', owner: 'alpha' },
    { status: 'planning', owner: 'beta' },
    { status: 'active', owner: 'beta' },
  ];

  const accessors: FilterAccessorMap<Item> = {
    status: (item) => item.status,
    owner: (item) => item.owner,
  };

  it('builds sections from declarative definitions with cascading filters', () => {
    const state = {
      status: ['active'],
      owner: ['beta'],
    };

    const definitions: CascadingSectionDefinition<Item>[] = [
      {
        id: 'status',
        title: 'Status',
        getSelectedValues: () => state.status,
        getOptions: (filtered) => {
          const activeCount = filtered.filter((item) => item.status === 'active').length;
          const planningCount = filtered.filter((item) => item.status === 'planning').length;
          return [
            { value: 'active', label: 'Active', count: activeCount },
            { value: 'planning', label: 'Planning', count: planningCount },
          ].filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'owner',
        title: 'Owner',
        getSelectedValues: () => state.owner,
        getOptions: (filtered) => {
          const alphaCount = filtered.filter((item) => item.owner === 'alpha').length;
          const betaCount = filtered.filter((item) => item.owner === 'beta').length;
          return [
            { value: 'alpha', label: 'Alpha', count: alphaCount },
            { value: 'beta', label: 'Beta', count: betaCount },
          ].filter((option) => (option.count || 0) > 0);
        },
      },
    ];

    const sections = buildCascadingCheckboxSections(items, state, accessors, definitions);

    expect(sections).toHaveLength(2);
    expect(sections[0].id).toBe('status');
    expect(sections[0].options.map((option) => option.value)).toEqual(['active', 'planning']);
    expect(sections[1].id).toBe('owner');
    expect(sections[1].options.map((option) => option.value)).toEqual(['alpha', 'beta']);
  });

  it('omits sections with no available options', () => {
    const state = {
      status: ['missing'],
      owner: ['missing'],
    };

    const definitions: CascadingSectionDefinition<Item>[] = [
      {
        id: 'owner',
        title: 'Owner',
        getSelectedValues: () => [],
        getOptions: (filtered) => filtered.map((item) => ({ value: item.owner, label: item.owner })),
      },
    ];

    const sections = buildCascadingCheckboxSections(items, state, accessors, definitions);
    expect(sections).toHaveLength(0);
  });
});
