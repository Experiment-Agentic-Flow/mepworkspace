import { TreeResponse } from 'trimble-connect-sdk';
export interface WbsTreeResponse extends TreeResponse {
  //forestId is needed to be able to load the all the trees and the nodes
  forestId: string;
}
