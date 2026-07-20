import { EstimateItem } from './estimate-item';
import { WbsLink } from './wbs-link';
import { WbsItem } from './WbsItem';
import { WbsType } from './WbsType';
import { WbsHierarchy } from './WbsHierarchy';
import { CostItem } from './cost-item';
import { CostType } from './cost-type';
import { CostCenter } from './cost-center';
import { TotalsPageItem } from './totalspageitem';
import { WbsEstimateIntersectDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { KeyQuantityType } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { WbsHierarchy as WbsHierarchyVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

export class EstimateDataSourceParts {
  estimateItems: Array<EstimateItem>;
  totalsPageItems: Array<TotalsPageItem>;
  wbsHierarchies: Array<WbsHierarchyVM>;
  wbsHierarchiesMock: Array<WbsHierarchy>;
  wbsTypesMock: Array<WbsType>;
  wbsItemsMock: Array<WbsItem>;
  wbsEstimateIntersectDtos: Array<WbsEstimateIntersectDto>;
  wbsLinks: Array<WbsLink>;
  keyQuantityTypes: Array<KeyQuantityType>;
  costTypes: Array<CostType>;
  costCenters: Array<CostCenter>;
  costItems: Array<CostItem>;

  constructor() {
    this.clear();
  }

  clear() {
    this.estimateItems = [];
    this.totalsPageItems = [];
    this.wbsHierarchies = [];
    this.wbsTypesMock = [];
    this.wbsItemsMock = [];
    this.wbsLinks = [];
    this.keyQuantityTypes = [];
    this.costCenters = [];
    this.costTypes = [];
    this.costItems = [];
  }
}
