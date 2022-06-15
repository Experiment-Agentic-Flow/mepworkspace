import { CreateJobItemModel } from '@hcworkspace/hcui/legacy/picklist/data-access';

export class CreateJobItemViewModel implements CreateJobItemModel {
  constructor() {
    this.estimateId = null;
    this.itemName = '';
    this.laborHours = null;
    this.unitPrice = null;
    this.size = null;
    this.shortDescription = null;
    this.itemType = false;
    this.catalogueNumber = '';
  }
  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours?: number;
  unitPrice?: number;
  size: string;
  shortDescription: string;
  itemType: boolean;
  fittingEntryId?: string;
  catalogueNumber: string;
}

export class CreateJobItemMultiSizeViewModel extends CreateJobItemViewModel {
  constructor() {
    super();
  }

  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
}
