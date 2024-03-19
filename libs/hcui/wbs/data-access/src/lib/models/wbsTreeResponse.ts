import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { TreeResponse } from 'trimble-connect-sdk';
export interface WbsTreeResponse extends TreeResponse {
  //forestId is needed to be able to load the all the trees and the nodes and the default TreeResponse type does not expose this as a field
  forestId?: string;
  industry?: DiscriminatorIndustry;
  region?: Region;
}
