import { GeneralContractorAssociation } from '@hcworkspace/fabui/shared/settings/models';
import { Location } from './location.model';
import { ProjectManagementInfo } from './project-management-info.model';
import { ProjectImageUpload } from './project-image-upload.model';
import { TrimbleConnectInfo } from './trimble-connect-info.model';

export interface CreateProjectRequest {
  name?: string | null;
  sequence?: string | null;
  status?: string | null;
  description?: string | null;
  projectType?: string | null;
  startDate?: string | null;
  color?: string | null;
  company?: string | null;
  jobsiteAddress?: Location | null;
  notes?: string | null;
  number?: string | null;
  prefix?: string | null;
  projectPhoto?: string | null;
  estimatedCompletion?: string | null;
  actualCompletion?: string | null;
  suffix?: string | null;
  tags?: string[] | null;
  trimbleConnect?: TrimbleConnectInfo | null;
  projectManagement?: ProjectManagementInfo | null;
  generalContractor?: GeneralContractorAssociation | null;
}
