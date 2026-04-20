import { FilterSelectionState } from '@hcworkspace/fabui/shared/filter-panel';
import { ProjectsFilterState, ProjectsFilterValue } from '../project-list-filter/project-list-filter.component';

export interface ProjectsFilterDateRange {
  dateFrom: string | null;
  dateTo: string | null;
}

type ProjectsFilterSectionId =
  | 'status'
  | 'priority'
  | 'projectType'
  | 'assignedShop'
  | 'company';

type ProjectsFilterMappedStateKey =
  | 'selectedStatus'
  | 'selectedPriority'
  | 'selectedProjectType'
  | 'selectedAssignedShop'
  | 'selectedCompany';

interface ProjectsStateSectionMapping {
  sectionId: ProjectsFilterSectionId;
  stateKey: ProjectsFilterMappedStateKey;
}

type ProjectsFilterMappedState = Record<ProjectsFilterMappedStateKey, ProjectsFilterValue>;

const SECTION_MAPPINGS: ProjectsStateSectionMapping[] = [
  { sectionId: 'status', stateKey: 'selectedStatus' },
  { sectionId: 'priority', stateKey: 'selectedPriority' },
  { sectionId: 'projectType', stateKey: 'selectedProjectType' },
  { sectionId: 'assignedShop', stateKey: 'selectedAssignedShop' },
  { sectionId: 'company', stateKey: 'selectedCompany' },
];

function toSelectionArray(value: string | string[] | undefined): string[] {
  if (!value || value === 'all') {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function toFilterValue(values: string[] | undefined): ProjectsFilterValue {
  if (!values || values.length === 0) {
    return 'all';
  }

  return values;
}

function normalizeDateValue(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : value;
}

export function buildSelectionStateFromProjectsFilterState(state: ProjectsFilterState): FilterSelectionState {
  const selectionState: FilterSelectionState = {};

  SECTION_MAPPINGS.forEach(({ sectionId, stateKey }) => {
    selectionState[sectionId] = toSelectionArray(state[stateKey]);
  });

  return selectionState;
}

export function buildDateRangeFromProjectsFilterState(state: ProjectsFilterState): ProjectsFilterDateRange {
  const dueDate = state.selectedDueDate;

  if (!dueDate || dueDate === 'all') {
    return {
      dateFrom: null,
      dateTo: null,
    };
  }

  const values = Array.isArray(dueDate) ? dueDate : [dueDate];

  return {
    dateFrom: normalizeDateValue(values[0]),
    dateTo: normalizeDateValue(values[1]),
  };
}

export function buildProjectsFilterStateFromSelection(
  selectionState: FilterSelectionState,
  dateRange: ProjectsFilterDateRange,
  currentState?: ProjectsFilterState
): ProjectsFilterState {
  const nextState: ProjectsFilterState = {
    searchTerm: currentState?.searchTerm || '',
    selectedStatus: 'all',
    selectedPriority: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedCompany: 'all',
    selectedTags: currentState?.selectedTags || [],
    sortBy: currentState?.sortBy || 'number',
  };

  const mappedState = nextState as ProjectsFilterMappedState;
  SECTION_MAPPINGS.forEach(({ sectionId, stateKey }) => {
    mappedState[stateKey] = toFilterValue(selectionState[sectionId]);
  });

  const fromValue = dateRange.dateFrom ?? '';
  const toValue = dateRange.dateTo ?? '';
  const hasAnyDate = Boolean(fromValue || toValue);
  nextState.selectedDueDate = hasAnyDate ? [fromValue, toValue] : 'all';

  return nextState;
}
