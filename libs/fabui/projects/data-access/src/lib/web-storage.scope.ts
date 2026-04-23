import { Provider } from '@angular/core';
import { WEB_STORAGE_SCOPE, WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';
import { KeywordSearchField, Project, SortFieldKey, SortOrder } from '@hcworkspace/fabui/projects/model';

type ProjectSightMode = 'none' | 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';

export interface ProjectListFilterState {
  viewMode: 'grid' | 'list' | 'table';
  searchTerm: string;
  searchTags: string[];
  searchFields: KeywordSearchField[];
  sortField: SortFieldKey;
  sortOrder: SortOrder;
}

export const PROJECT_LIST_FILTER_CONTEXT: WebStorageContext<ProjectListFilterState> = {
  key: 'projects.project-list.filter',
  includeTenant: true,
  includeUser: true,
  behavior: WebStorageBehavior.Hybrid,
};

// Implement PROJECTS specific WebStorageContext models and add them to the projectsWebStorageScopeProviders
// Register them with WEB_STORAGE_SCOPE multi-token
// See libs/fabui/shared/web-storage/README.md for the implementation pattern
export const projectsWebStorageScopeProviders: Provider[] = [
  { provide: WEB_STORAGE_SCOPE, useValue: PROJECT_LIST_FILTER_CONTEXT, multi: true },
];
