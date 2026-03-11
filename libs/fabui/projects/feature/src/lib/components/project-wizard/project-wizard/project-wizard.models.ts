import { Project } from '@hcworkspace/fabui/projects/model';

type ProjectSightMode = 'none' | 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';

export interface ProjectWizardDraft extends Project {
  projectSightMode?: ProjectSightMode;
  projectSightPortfolio?: string | null;
  trimbleConnectMode?: TrimbleConnectMode;
  autoSyncAccess?: boolean;
  trimbleConnectLinkedWorkspaceId?: string | null;
  projectSightLinkedProjectId?: string | null;
}
