import { TwineRec } from './twine-rec';

export class EstimateBase extends TwineRec {
  name: string;
  createdOn: Date;
  createdBy: string;
  createdById: string;
  lastModifiedOn: Date;
  lastModifiedBy: string;
  lastModifiedById: string;
  readOnly: boolean;
  // TODO: Uncomment if needed
  //isCostLibrary: boolean;
  connectId: string;
  thumbnailId: string;
  // May not needed since MEPEstimateDto has it
  projectId: string;
}
