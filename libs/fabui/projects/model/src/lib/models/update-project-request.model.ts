import { Location } from './location.model';
import { ProjectManagementInfo } from './project-management-info.model';
import { TrimbleConnectInfo } from './trimble-connect-info.model';

export interface UpdateProjectRequest {
  description: string;
  materialType: string;
  name: string;
  priority: string;
  startDate: string;
  status: string;
  assignedShop?: string | null;
  color?: string | null;
  company?: string | null;
  jobsiteAddress?: Location;
  notes?: string | null;
  number?: string | null;
  prefix?: string | null;
  primaryMaterial?: string | null;
  projectPhoto?: string | null;
  projectType?: string | null;
  sequence?: string | null;
  estimatedCompletion?: string | null;
  actualCompletion?: string | null;
  suffix?: string | null;
  tags?: string[] | null;
  trimbleConnect?: TrimbleConnectInfo;
  projectManagement?: ProjectManagementInfo;
}
