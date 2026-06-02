// these are settings that the user does not access through EstimateInfo, but are related to WBSes (the alternate is managed as a WBS)
export class EstimateInfoSectionWbs {
  attributeWbsTypeIds: string[] = [];
  // A WBS can be an alternate in estimate A but not in B, so store type IDs here. Storing alternate status/others is FU.
  alternateWbsTypeIds: string[] = [];
  alternateBaseEstimateName: string;
}
