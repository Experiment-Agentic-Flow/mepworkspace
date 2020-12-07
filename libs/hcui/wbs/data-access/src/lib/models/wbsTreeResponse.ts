import { TreeResponse } from 'trimble-connect-sdk';
import { Policy } from 'trimble-connect-sdk/policy';
export class WbsTreeResponse implements TreeResponse {
  id: string;
  createdAt: string;
  createdBy: string;
  modifiedAt: string;
  modifiedBy: string;
  v: number;
  policy?: Policy;
  deleted?: boolean;
  name: string;
  description?: string;
  type: string;
  _actions?: string[];
  forestId: string;
}
