import { TreeResponse } from 'trimble-connect-sdk';
export interface WbsTreeResponse extends TreeResponse {
  forestId: string;
}
