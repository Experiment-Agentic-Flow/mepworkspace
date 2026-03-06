import { FilterSelectionState } from '@hcworkspace/fabui/shared/feature';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';

export interface ProjectsFilterDateRange {
  dateFrom: string | null;
  dateTo: string | null;
}

type ProjectsFilterSectionId =
  | 'status'
  | 'priority'
  | 'projectType'
  | 'buildingType'
  | 'assignedShop'
  | 'company'
  | 'generalContractor'
  | 'projectManager'
  | 'shopForeman'
  | 'siteSuperintendent';

type ProjectsFilterMappedStateKey =
  | 'selectedStatus'
  | 'selectedPriority'
  | 'selectedProjectType'
  | 'selectedBuildingType'
  | 'selectedAssignedShop'
  | 'selectedCompany'
  | 'selectedGeneralContractor'
  | 'selectedProjectManager'
  | 'selectedShopForeman'
  | 'selectedSiteSuperintendent';

interface ProjectsStateSectionMapping {
  sectionId: ProjectsFilterSectionId;
  stateKey: ProjectsFilterMappedStateKey;
}

const SECTION_MAPPINGS: ProjectsStateSectionMapping[] = [
  { sectionId: 'status', stateKey: 'selectedStatus' },
  { sectionId: 'priority', stateKey: 'selectedPriority' },
  { sectionId: 'projectType', stateKey: 'selectedProjectType' },
  { sectionId: 'buildingType', stateKey: 'selectedBuildingType' },
  { sectionId: 'assignedShop', stateKey: 'selectedAssignedShop' },
  { sectionId: 'company', stateKey: 'selectedCompany' },
  { sectionId: 'generalContractor', stateKey: 'selectedGeneralContractor' },
  { sectionId: 'projectManager', stateKey: 'selectedProjectManager' },
  { sectionId: 'shopForeman', stateKey: 'selectedShopForeman' },
  { sectionId: 'siteSuperintendent', stateKey: 'selectedSiteSuperintendent' },
];

function toSelectionArray(value: string | string[] | undefined): string[] {
  if (!value || value === 'all') {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function toFilterValue(values: string[] | undefined): string | string[] {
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
    selectedBuildingType: 'all',
    selectedAssignedShop: 'all',
    selectedCompany: 'all',
    selectedGeneralContractor: 'all',
    selectedProjectManager: 'all',
    selectedShopForeman: 'all',
    selectedSiteSuperintendent: 'all',
    selectedTags: currentState?.selectedTags || [],
    hideCompleted: currentState?.hideCompleted || false,
    sortBy: currentState?.sortBy || 'number',
  };

  SECTION_MAPPINGS.forEach(({ sectionId, stateKey }) => {
    nextState[stateKey] = toFilterValue(selectionState[sectionId]);
  });

  const dueDateValues = [dateRange.dateFrom || '', dateRange.dateTo || ''].filter((value) => value);
  nextState.selectedDueDate = dueDateValues.length > 0 ? dueDateValues : 'all';

  return nextState;
}
