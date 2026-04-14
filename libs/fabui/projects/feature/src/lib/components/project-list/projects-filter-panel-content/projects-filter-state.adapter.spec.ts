import { FilterSelectionState } from '@hcworkspace/fabui/shared/feature';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import {
  buildDateRangeFromProjectsFilterState,
  buildProjectsFilterStateFromSelection,
  buildSelectionStateFromProjectsFilterState,
} from './projects-filter-state.adapter';

describe('projects-filter-state.adapter', () => {
  const baseState: ProjectsFilterState = {
    searchTerm: 'abc',
    selectedStatus: 'all',
    selectedPriority: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedCompany: 'all',
    selectedTags: ['tag'],
    sortBy: 'name',
  };

  it('builds selection state from projects filter state', () => {
    const state: ProjectsFilterState = {
      ...baseState,
      selectedStatus: 'active',
      selectedProjectType: ['commercial', 'industrial'],
      selectedAssignedShop: 'Shop A',
    };

    const selectionState = buildSelectionStateFromProjectsFilterState(state);

    expect(selectionState['status']).toEqual(['active']);
    expect(selectionState['projectType']).toEqual(['commercial', 'industrial']);
    expect(selectionState['assignedShop']).toEqual(['Shop A']);
    expect(selectionState['priority']).toEqual([]);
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
      priority: ['high'],
      projectType: [],
      assignedShop: [],
      company: ['Company A'],
    };

    const result = buildProjectsFilterStateFromSelection(
      selectionState,
      { dateFrom: '2026-03-01', dateTo: null },
      baseState
    );

    expect(result.selectedStatus).toEqual(['active']);
    expect(result.selectedPriority).toEqual(['high']);
    expect(result.selectedProjectType).toBe('all');
    expect(result.selectedDueDate).toEqual(['2026-03-01', '']);
    expect(result.searchTerm).toBe('abc');
    expect(result.selectedTags).toEqual(['tag']);
    expect(result.sortBy).toBe('name');
  });
});
