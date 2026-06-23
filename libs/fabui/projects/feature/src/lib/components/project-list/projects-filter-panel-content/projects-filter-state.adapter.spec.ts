// eslint-disable-next-line @nx/enforce-module-boundaries
import { FilterSelectionState } from '@hcworkspace/fabui/shared/filter-panel';
import { ProjectsFilterState } from '@hcworkspace/fabui/projects/models';
import { ProjectStatus } from '@hcworkspace/fabui/projects/models';
import {
  buildDateRangeFromProjectsFilterState,
  buildProjectsFilterStateFromSelection,
  buildSelectionStateFromProjectsFilterState,
} from './projects-filter-state.adapter';

describe('projects-filter-state.adapter', () => {
  const baseState: ProjectsFilterState = {
    searchTerm: 'abc',
    selectedStatus: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedGeneralContractor: 'all',
    selectedTags: ['tag'],
    sortBy: 'name',
  };

  it('builds selection state from projects filter state', () => {
    const state: ProjectsFilterState = {
      ...baseState,
      selectedStatus: ProjectStatus.Active,
      selectedProjectType: ['commercial', 'industrial'],
      selectedAssignedShop: 'Shop A',
      selectedGeneralContractor: ['GC One', 'GC Two'],
    };

    const selectionState = buildSelectionStateFromProjectsFilterState(state);

    expect(selectionState['status']).toEqual([ProjectStatus.Active]);
    expect(selectionState['projectType']).toEqual(['commercial', 'industrial']);
    expect(selectionState['assignedShop']).toEqual(['Shop A']);
    expect(selectionState['generalContractor']).toEqual(['GC One', 'GC Two']);
    expect(selectionState['tags']).toEqual(['tag']);
  });

  it('builds valid date range from projects filter state', () => {
    const state: ProjectsFilterState = {
      ...baseState,
      selectedDueDate: ['2026-03-01', '2026-03-31'],
    };

    const dateRange = buildDateRangeFromProjectsFilterState(state);
    expect(dateRange.dateFrom).toBe('2026-03-01');
    expect(dateRange.dateTo).toBe('2026-03-31');
  });

  it('drops invalid date values', () => {
    const state: ProjectsFilterState = {
      ...baseState,
      selectedDueDate: ['invalid-date', '2026-03-31'],
    };

    const dateRange = buildDateRangeFromProjectsFilterState(state);
    expect(dateRange.dateFrom).toBeNull();
    expect(dateRange.dateTo).toBe('2026-03-31');
  });

  it('builds projects filter state from selection and preserves non-panel fields', () => {
    const selectionState: FilterSelectionState = {
      status: ['active'],
      projectType: [],
      assignedShop: [],
      generalContractor: ['GC One'],
      tags: ['fab', 'priority'],
    };

    const result = buildProjectsFilterStateFromSelection(
      selectionState,
      { dateFrom: '2026-03-01', dateTo: null },
      baseState
    );

    expect(result.selectedStatus).toEqual(['active']);
    expect(result.selectedProjectType).toBe('all');
    expect(result.selectedAssignedShop).toBe('all');
    expect(result.selectedGeneralContractor).toEqual(['GC One']);
    expect(result.selectedDueDate).toEqual(['2026-03-01', '']);
    expect(result.searchTerm).toBe('abc');
    expect(result.selectedTags).toEqual(['fab', 'priority']);
    expect(result.sortBy).toBe('name');
  });

  it('rounds trip filter state for general contractor', () => {
    const originalState: ProjectsFilterState = {
      ...baseState,
      selectedGeneralContractor: ['Contractor A', 'Contractor B'],
    };

    const selectionState = buildSelectionStateFromProjectsFilterState(originalState);
    const roundTripState = buildProjectsFilterStateFromSelection(
      selectionState,
      { dateFrom: null, dateTo: null },
      originalState
    );

    expect(roundTripState.selectedGeneralContractor).toEqual(['Contractor A', 'Contractor B']);
  });

  it('defaults general contractor to "all" when not provided', () => {
    const selectionState: FilterSelectionState = {
      status: [],
      projectType: [],
      assignedShop: [],
      generalContractor: [],
      tags: ['all', ''],
    };

    const result = buildProjectsFilterStateFromSelection(
      selectionState,
      { dateFrom: null, dateTo: null },
      undefined
    );

    expect(result.selectedGeneralContractor).toBe('all');
    expect(result.selectedTags).toEqual([]);
  });
});
