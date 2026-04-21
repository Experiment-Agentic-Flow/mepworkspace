import { Provider } from '@angular/core';
import { WEB_STORAGE_SCOPE, WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';
import { KeywordSearchField, Project, SortFieldKey, SortOrder } from '@hcworkspace/fabui/projects/model';

type ProjectSightMode = 'none' | 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';

export interface ProjectWizardFormData extends Partial<Project> {
  projectSightMode?: ProjectSightMode;
  projectSightPortfolio?: string | null;
  trimbleConnectMode?: TrimbleConnectMode;
  autoSyncAccess?: boolean;
  trimbleConnectLinkedWorkspaceId?: string | null;
  projectSightLinkedProjectId?: string | null;
}

export interface ProjectListFilterState {
  viewMode: 'grid' | 'list' | 'table';
  searchTerm: string;
  searchTags: string[];
  searchFields: KeywordSearchField[];
  sortField: SortFieldKey;
  sortOrder: SortOrder;
}

export const PROJECT_WIZARD_FORM_DATA_CONTEXT: WebStorageContext<ProjectWizardFormData> = {
  key: 'projects.project-wizard.form-data',
  behavior: WebStorageBehavior.Session,
};

export const PROJECT_LIST_FILTER_CONTEXT: WebStorageContext<ProjectListFilterState> = {
  key: 'projects.project-list.filter',
  includeTenant: true,
  includeUser: false,
  behavior: WebStorageBehavior.Hybrid,
};

export const projectsWebStorageScopeProviders: Provider[] = [
  { provide: WEB_STORAGE_SCOPE, useValue: PROJECT_WIZARD_FORM_DATA_CONTEXT, multi: true },
  { provide: WEB_STORAGE_SCOPE, useValue: PROJECT_LIST_FILTER_CONTEXT, multi: true },
];
