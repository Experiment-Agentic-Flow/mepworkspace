import { ViewGroupRec, ViewRecGroupType, ViewSortInfo } from "@hcworkspace/ecui/ui-common";
import { Guid } from "guid-typescript";
import { Estimate } from "./estimate";
import { EstimatingGroupEntity } from './estimating-group-entity';
import { TotalsPageRowItem } from "./totals-page-row-item";

export class TotalsPageRowItemGroupRow extends TotalsPageRowItem implements EstimatingGroupEntity {
  level: number;
  sorts: ViewSortInfo[];
  groupType: ViewRecGroupType;

  constructor(estimateOrEstimateId: string | Estimate, id: string) {
    super(estimateOrEstimateId, id);
  }

  static factory(forTotalize: boolean, params: any, template: object): TotalsPageRowItemGroupRow | ViewGroupRec {
    const estimate = params as Estimate;
    const rand = Guid.create().toString();

    const dataItem = new TotalsPageRowItemGroupRow(estimate, "@" + rand);
    if (template && template instanceof TotalsPageRowItem) {
      const totalsPageRowItemTemplate = template as TotalsPageRowItem;
    }
    return dataItem;
  }
}
