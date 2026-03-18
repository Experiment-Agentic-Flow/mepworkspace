export class WbsEstimateIntersectDto {
  id: string;

  // typesId of the wbsItem.  This is somewhat redundant unless the wbsId is empty, in which case we need it.  So always set and test this.
  wbsTypeId: string;

  //id of the wbsItem or if the wbsItem is the unassigned wbsItem, then use null (because the unassigned item does not live in the service and has transient id)
  wbsId: string;
  
  /// id of the estimate
  estimateId: string;
  
  quantity: number;
  unit: string;
  keyQuantityType: string;

  isAlternateActive: boolean = false;
  isAlternateChildrenExclusive: boolean = false; // radio button children

  // this just an idea - it might be nice for the user if the alternate tree remembers its expand/collapse state
  //isAlternateExpanded: boolean = false;
  // Rich 9/1/2022 I commented the above out. The expand/collapse states would be user-specific, but this class is the data model for records that all users share.
}

