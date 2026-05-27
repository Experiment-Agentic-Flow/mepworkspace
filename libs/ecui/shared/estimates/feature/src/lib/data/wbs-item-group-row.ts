import { Estimate } from './estimate';
import { WbsItem, WbsType } from './wbs-hierarchy-type-item';

// DVRBCB
// this is an idea for not carrying about a group type on an estrec
export class WbsItemGroupRow extends WbsItem {
  constructor(
    estimateOrEstimateId: string | Estimate,
    id: string = "",
    parentWbsTypeOrWbsTypeId?: string | WbsType,
    parentWbsItemId?: string
  ) {
    super(estimateOrEstimateId, id, "", "", parentWbsTypeOrWbsTypeId, parentWbsItemId);
  }
}
