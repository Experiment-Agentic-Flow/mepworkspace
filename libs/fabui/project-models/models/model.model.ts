import { IAuditInfo } from './audit-info.model';
import { ITrimbleConnectInfo } from './trimble-connect-info.model';

export interface IModel {
  id: string | null;
  projectId: string | null;
  trimbleConnect: ITrimbleConnectInfo;
  modelId: string | null;
  versionId: string | null;
  revision: number;
  size: number;
  name: string | null;
  path: string | null;
  ingested: boolean;
  outdated: boolean;
  createInfo: IAuditInfo;
  updateInfo: IAuditInfo;
}
