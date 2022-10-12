import { TreeResponse } from 'trimble-connect-sdk';
export interface LayerTreeResponse extends TreeResponse {
  //forestId is needed to be able to load the all the trees and the nodes and the default TreeResponse type does not expose this as a field
  forestId?: string;
}
