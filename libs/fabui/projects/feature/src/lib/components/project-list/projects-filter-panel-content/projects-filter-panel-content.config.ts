import { ProjectsFilterState } from '@hcworkspace/fabui/projects/models';

export type FilterAccessorKey = 'status' | 'projectType' | 'assignedShop' | 'generalContractor' | 'tags';

export type PicklistKey = 'statusPicklist' | 'projectTypePicklist';

export type SelectionMode = 'single' | 'multi';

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
  showZeroCountOptions?: boolean;
}> = [
  {
    id: 'status',
    titleKey: 'projects.sidebar.status',
    accessorKey: 'status',
    apiField: 'status',
    picklistKey: 'statusPicklist',
    labelPrefix: 'projects.picklists.status',
    selectedKey: 'selectedStatus',
    mode: 'multi',
    showZeroCountOptions: false,
  },
  {
    id: 'projectType',
    titleKey: 'projects.filter.projectType',
    accessorKey: 'projectType',
    apiField: 'projectType',
    picklistKey: 'projectTypePicklist',
    labelPrefix: 'projects.picklists.projectType',
    selectedKey: 'selectedProjectType',
    mode: 'multi',
    showZeroCountOptions: false,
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
  showZeroCountOptions?: boolean;
}> = [
  // Assigned Shop filter temporarily removed; this will be re-added in a future update.
  // {
  //   id: 'assignedShop',
  //   titleKey: 'projects.filter.assignedShop',
  //   accessorKey: 'assignedShop',
  //   apiField: 'assignedShop',
  //   selectedKey: 'selectedAssignedShop',
  //   mode: 'multi',
  //   showZeroCountOptions: false,
  // },
  {
    id: 'generalContractor',
    titleKey: 'projects.filter.generalContractor',
    accessorKey: 'generalContractor',
    apiField: 'generalcontractor.name',
    selectedKey: 'selectedGeneralContractor',
    mode: 'multi',
    showZeroCountOptions: false,
  },
  {
    id: 'tags',
    titleKey: 'projects.filter.tags',
    accessorKey: 'tags',
    apiField: 'tags',
    selectedKey: 'selectedTags',
    mode: 'multi',
    showZeroCountOptions: false,
  },
];
