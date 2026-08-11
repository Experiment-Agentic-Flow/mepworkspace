// Canonical Corsa / FabUI project API types
export type { Project as FabuiProject } from '@hcworkspace/fabui/projects/models';
export {
  Location,
  TrimbleConnectInfo,
  ProjectManagementInfo,
  AuditInfo,
  PaginationCriteria,
  PaginationMetadata,
  SearchProjectsRequest,
  SearchProjectsResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
  SortField,
  PROJECT_SORT_FIELDS,
  isSortFieldKey,
  SearchCriteria,
  FilterGroup,
  FilterElement,
  KeywordSearch,
  PROJECT_KEYWORD_SEARCH_FIELDS,
  isKeywordSearchField,
  TCProject,
  ProjectColor,
  getProjectColorById,
  getProjectColorByHex,
  getProjectColors,
  isLightColor,
} from '@hcworkspace/fabui/projects/models';

export type { SortFieldKey, SortOrder, KeywordSearchField } from '@hcworkspace/fabui/projects/models';

export { ProjectStatus } from './lib/models/project-status.model';
export { ProjectPriority } from './lib/models/project-priority.model';
export type { MaterialType } from './lib/models/project-material-type.model';

export { ProjectViewModel } from './lib/models/project-view.model';
/** App primary type — same as historical fabui-design `Project` */
export type { ProjectViewModel as Project } from './lib/models/project-view.model';

export { ProjectAggregateStats } from './lib/models/project-aggregate-stats.model';
export { ProjectSettings } from './lib/models/project-settings.model';
export * from './lib/models/project-file.model';
export * from './lib/models/work-package.model';
export type { TDateISO, TDateISODate, TDateISOTime } from './lib/models/tdate-iso.model';
