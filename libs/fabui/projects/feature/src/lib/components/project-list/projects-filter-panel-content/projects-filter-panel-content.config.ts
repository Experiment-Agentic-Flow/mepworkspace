import { ProjectsFilterState, ProjectStatus } from '@hcworkspace/fabui/projects/models';

export type FilterAccessorKey = 'status' | 'projectType' | 'assignedShop' | 'generalContractor' | 'tags';

export type PicklistKey = 'projectTypePicklist';

export type SelectionMode = 'single' | 'multi';

export const STATUS_OPTION_CONFIG = [
  { value: ProjectStatus.Planning, labelKey: 'projects.picklists.status.planning' },
  { value: ProjectStatus.Active, labelKey: 'projects.picklists.status.active' },
  { value: ProjectStatus.OnHold, labelKey: 'projects.picklists.status.onHold' },
  { value: ProjectStatus.Completed, labelKey: 'projects.picklists.status.completed' },
] as const;

export const PICKLIST_SECTION_CONFIG: Array<{
  id: string;
  titleKey: string;
  accessorKey: FilterAccessorKey;
  /** Field name sent to the grouped-projects API in `groupBy[0].field`. */
  apiField: string;
  picklistKey: PicklistKey;
  labelPrefix: string;
  selectedKey: keyof ProjectsFilterState;
  mode: SelectionMode;
}> = [
  {
    id: 'projectType',
    titleKey: 'projects.filter.projectType',
    accessorKey: 'projectType',
    apiField: 'projectType',
    picklistKey: 'projectTypePicklist',
    labelPrefix: 'projects.picklists.projectType',
    selectedKey: 'selectedProjectType',
    mode: 'multi',
  },
];

export const UNIQUE_SECTION_CONFIG: Array<{
  id: string;
  titleKey: string;
  accessorKey: FilterAccessorKey;
  /** Field name sent to the grouped-projects API in `groupBy[0].field`. */
  apiField: string;
  selectedKey: keyof ProjectsFilterState;
  mode: SelectionMode;
}> = [
  // Assigned Shop filter temporarily removed; this will be re-added in a future update.
  // {
  //   id: 'assignedShop',
  //   titleKey: 'projects.filter.assignedShop',
  //   accessorKey: 'assignedShop',
  //   apiField: 'assignedShop',
  //   selectedKey: 'selectedAssignedShop',
  //   mode: 'multi',
  // },
  {
    id: 'generalContractor',
    titleKey: 'projects.filter.generalContractor',
    accessorKey: 'generalContractor',
    apiField: 'generalcontractor.name',
    selectedKey: 'selectedGeneralContractor',
    mode: 'multi',
  },
  {
    id: 'tags',
    titleKey: 'projects.filter.tags',
    accessorKey: 'tags',
    apiField: 'tags',
    selectedKey: 'selectedTags',
    mode: 'multi',
  },
];
