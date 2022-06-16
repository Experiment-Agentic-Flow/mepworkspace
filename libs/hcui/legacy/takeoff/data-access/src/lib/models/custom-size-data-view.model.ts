import { CustomSizeData } from '@hcworkspace/hcui/legacy/picklist/data-access';

export class CustomSizeDataViewModel implements CustomSizeData {
  constructor() {
    this.laborHours = null;
    this.unitPrice = null;
    this.size = null;
  }

  laborHours?: number;
  unitPrice?: number;
  size: string;
  itemId: string;
}

export class CustomMultiSizeDataViewModel extends CustomSizeDataViewModel {
  constructor() {
    super();
  }

  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
}
