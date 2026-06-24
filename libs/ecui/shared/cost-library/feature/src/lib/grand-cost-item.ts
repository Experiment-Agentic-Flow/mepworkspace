import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';

export class GrandCostItem {
  public displayNameUnitCost: string;
  public displayNameTotal: string;
  public totalUnitCost: number;
  public total: number;
  public costCenter: CostCenter;
}
