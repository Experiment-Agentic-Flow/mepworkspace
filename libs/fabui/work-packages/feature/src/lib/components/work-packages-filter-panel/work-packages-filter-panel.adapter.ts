import {
  FilterGroup,
  GroupedWorkPackagesData,
  GroupedSearchWorkPackagesRequest,
  SearchCriteria,
} from '@hcworkspace/fabui/work-packages/models';
import {
  WORK_PACKAGE_CHECKBOX_SECTION_CONFIG,
  WORK_PACKAGE_DATE_SECTION_CONFIG,
} from './work-packages-filter-panel.config';

export type WorkPackageFilterCondition = {
  field?: string;
  operator?: string;
  values?: unknown[];
  group?: string;
  conditions?: WorkPackageFilterCondition[];
};

export type WorkPackageDateRange = {
  dateFrom: string | null;
  dateTo: string | null;
};

export type ParsedWorkPackageDateRange = {
  hasBounds: boolean;
  fromTime?: number;
  toTime?: number;
};

export type WorkPackageDateSectionState = Record<string, WorkPackageDateRange>;

export type WorkPackageSelectionState = Record<string, string[]>;

export type WorkPackageFilterState = {
  selectedValues: WorkPackageSelectionState;
  dateSections: WorkPackageDateSectionState;
};

export type WorkPackageFilterOption = {
  value: string;
  label: string;
  count: number;
};

export const buildGroupedWorkPackagesRequest = (
  searchCriteria: SearchCriteria | undefined,
  apiField: string,
  pageSize = 500
): GroupedSearchWorkPackagesRequest => ({
  search: searchCriteria,
  pagination: {
    pageIndex: 0,
    pageSize,
  },
  grouping: {
    groupBy: [{ field: apiField }],
    includeItems: false,
  },
});

export const mapGroupedWorkPackageOptions = (
  groups: GroupedWorkPackagesData[] | undefined,
  resolveLabel: (value: string) => string
): WorkPackageFilterOption[] =>
  (groups ?? [])
    .map((group) => {
      const value = group.groupKey?.[0]?.value ?? '';
      if (!value) {
        return undefined;
      }

      return {
        value,
        label: resolveLabel(value),
        count: group.itemCount ?? 0,
      };
    })
    .filter((option): option is WorkPackageFilterOption => !!option)
    .sort((left, right) => left.label.localeCompare(right.label));

export const mergeSelectedFilterOptions = (
  options: WorkPackageFilterOption[],
  selected: string[],
  resolveSelectedLabel: (value: string) => string
): WorkPackageFilterOption[] => {
  const nextOptions = [...options];
  const optionValues = new Set(nextOptions.map((option) => option.value));

  for (const value of selected) {
    if (!optionValues.has(value)) {
      nextOptions.push({
        value,
        label: resolveSelectedLabel(value),
        count: 0,
      });
      optionValues.add(value);
    }
  }

  return nextOptions;
};

export const buildWorkPackageFilterStateFromGroup = (group: FilterGroup | undefined): WorkPackageFilterState => {
  if (!group?.conditions?.length) {
    return {
      selectedValues: {},
      dateSections: {},
    };
  }

  const selectedValues: WorkPackageSelectionState = {};
  const dateSections: WorkPackageDateSectionState = {};

  for (const dateSection of WORK_PACKAGE_DATE_SECTION_CONFIG) {
    dateSections[dateSection.id] = { dateFrom: null, dateTo: null };
  }

  const pushSelected = (sectionId: string, value: string): void => {
    if (!value) {
      return;
    }

    selectedValues[sectionId] = selectedValues[sectionId] ?? [];
    if (!selectedValues[sectionId].includes(value)) {
      selectedValues[sectionId].push(value);
    }
  };

  const collect = (condition: WorkPackageFilterCondition): void => {
    if (!condition) {
      return;
    }

    if (condition.group && Array.isArray(condition.conditions)) {
      for (const nested of condition.conditions) {
        collect(nested);
      }
      return;
    }

    const field = condition.field;
    const operator = condition.operator;
    const values = Array.isArray(condition.values) ? condition.values : [];
    const firstValue = values.length > 0 ? String(values[0]) : '';

    if (!field || !operator) {
      return;
    }

    switch (field) {
      case 'status':
      case 'workshop.id':
      case 'tags':
      case 'project.id':
        if (operator === 'eq') {
          const sectionId = WORK_PACKAGE_CHECKBOX_SECTION_CONFIG.find((section) => section.field === field)?.id;
          if (sectionId) {
            pushSelected(sectionId, firstValue);
          }
        }
        break;
      case 'dueDate':
      case 'vdcDueDate':
      case 'fabricationStartDate':
        if (!dateSections[field]) {
          break;
        }
        if (operator === 'gte') {
          dateSections[field].dateFrom = firstValue || null;
        }
        if (operator === 'lte') {
          dateSections[field].dateTo = firstValue || null;
        }
        break;
      default:
        break;
    }
  };

  for (const condition of group.conditions) {
    collect(condition as WorkPackageFilterCondition);
  }

  return {
    selectedValues,
    dateSections,
  };
};

export const buildWorkPackageFilterGroup = (
  selectedValues: WorkPackageSelectionState,
  dateSections: WorkPackageDateSectionState,
  excludeSectionId?: string
): FilterGroup | undefined => {
  const conditions: WorkPackageFilterCondition[] = [];

  for (const { id, field } of WORK_PACKAGE_CHECKBOX_SECTION_CONFIG) {
    if (id === excludeSectionId) {
      continue;
    }

    const rawValues = selectedValues[id];
    if (!rawValues || rawValues.length === 0) {
      continue;
    }

    const values = rawValues.filter((value) => value && value.trim().length > 0);
    if (values.length === 0) {
      continue;
    }

    if (values.length === 1) {
      conditions.push({ field, operator: 'eq', values });
      continue;
    }

    conditions.push({
      group: 'OR',
      conditions: values.map((value) => ({ field, operator: 'eq', values: [value] })),
    });
  }

  for (const { id, apiField } of WORK_PACKAGE_DATE_SECTION_CONFIG) {
    const range = dateSections[id];
    if (range?.dateFrom) {
      conditions.push({ field: apiField, operator: 'gte', values: [range.dateFrom] });
    }
    if (range?.dateTo) {
      conditions.push({ field: apiField, operator: 'lte', values: [range.dateTo] });
    }
  }

  return conditions.length > 0 ? ({ group: 'AND', conditions } as FilterGroup) : undefined;
};

export const prepareWorkPackageDateRange = (range: WorkPackageDateRange | undefined): ParsedWorkPackageDateRange => {
  const fromValue = range?.dateFrom?.trim() ?? '';
  const toValue = range?.dateTo?.trim() ?? '';

  if (!fromValue && !toValue) {
    return { hasBounds: false };
  }

  const fromTime = fromValue ? Date.parse(fromValue) : Number.NaN;
  const toTime = toValue ? Date.parse(toValue) : Number.NaN;

  return {
    hasBounds: true,
    ...(Number.isNaN(fromTime) ? {} : { fromTime }),
    ...(Number.isNaN(toTime) ? {} : { toTime }),
  };
};

export const matchesParsedWorkPackageDateRange = (
  dateValue: string | null,
  range: ParsedWorkPackageDateRange
): boolean => {
  if (!range.hasBounds) {
    return true;
  }

  if (!dateValue) {
    return false;
  }

  const currentTime = Date.parse(dateValue);
  if (Number.isNaN(currentTime)) {
    return false;
  }

  if (range.fromTime !== undefined && currentTime < range.fromTime) {
    return false;
  }

  if (range.toTime !== undefined && currentTime > range.toTime) {
    return false;
  }

  return true;
};
