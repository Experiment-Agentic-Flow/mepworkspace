import { ProjectStatus } from '@hcworkspace/fabui/projects/model';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';

export type FilterAccessorKey =
  | 'status'
  | 'priority'
  | 'projectType'
  | 'assignedShop'
  | 'company';

export type PicklistKey = 'priorityPicklist' | 'projectTypePicklist';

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
  picklistKey: PicklistKey;
  labelPrefix: string;
  selectedKey: keyof ProjectsFilterState;
  mode: SelectionMode;
}> = [
  {
    id: 'priority',
    titleKey: 'projects.sidebar.priority',
    accessorKey: 'priority',
    picklistKey: 'priorityPicklist',
    labelPrefix: 'projects.picklists.priority',
    selectedKey: 'selectedPriority',
    mode: 'single',
  },
  {
    id: 'projectType',
    titleKey: 'projects.filter.projectType',
    accessorKey: 'projectType',
    picklistKey: 'projectTypePicklist',
    labelPrefix: 'projects.picklists.projectType',
    selectedKey: 'selectedProjectType',
    mode: 'single',
  },
];

export const UNIQUE_SECTION_CONFIG: Array<{
  id: string;
  titleKey: string;
  accessorKey: FilterAccessorKey;
  selectedKey: keyof ProjectsFilterState;
  mode: SelectionMode;
}> = [
  {
    id: 'assignedShop',
    titleKey: 'projects.filter.assignedShop',
    accessorKey: 'assignedShop',
    selectedKey: 'selectedAssignedShop',
    mode: 'single',
  },
  {
    id: 'company',
    titleKey: 'projects.filter.company',
    accessorKey: 'company',
    selectedKey: 'selectedCompany',
    mode: 'single',
  },
];
