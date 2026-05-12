import { GeneralContractorAssociation } from '@hcworkspace/fabui/shared/settings';
import { AuditInfo } from './audit-info.model';
import { Location } from './location.model';
import { ProjectManagementInfo } from './project-management-info.model';
import { TrimbleConnectInfo } from './trimble-connect-info.model';

export interface Project {
  id?: string | null;
  assignedShop?: string | null;
  color?: string | null;
  company?: string | null;
  description?: string | null;
  errors?: string[] | null;
  jobsiteAddress?: Location;
  materialType?: string | null;
  name?: string | null;
  notes?: string | null;
  number?: string | null;
  prefix?: string | null;
  primaryMaterial?: string | null;
  priority?: string | null;
  projectPhoto?: string | null;
  projectType?: string | null;
  sequence?: string | null;
  startDate?: string | null;
  estimatedCompletion?: string | null;
  actualCompletion?: string | null;
  generalContractor?: GeneralContractorAssociation | null;
  status?: string | null;
  suffix?: string | null;
  tags?: string[] | null;
  trimbleConnect?: TrimbleConnectInfo | null;
  projectManagement?: ProjectManagementInfo;
  createInfo?: AuditInfo;
  updateInfo?: AuditInfo;
}
