import { EstimatingEntity } from './estimating-entity';
import { Estimate } from './estimate';
import { TypeId } from './TypeId';
import { CostItemFlags } from '@hcworkspace/ecui/shared/cost-types/model';

export class CostItemBase extends EstimatingEntity {

  constructor(estimateOrEstimateId: string | Estimate, id: string) {
    super(estimateOrEstimateId, TypeId.CostItem, id);
  }

  itemId: string;
  costTypeId: string;
  costCenterId: string;
  jobCostCategoryId: string;
  costCategory: string;
  rateTableDatabaseId: string;

  code: string;
  rateTableName: string;
  rateTableColumnName: string;

  conversion: number;
  //conversionFlags: number;
  conversionAdjusted: number;
  quantity: number;
  quantityAdjustment: number;
  quantityAdjustmentMethod: number;
  quantityAdjusted: number;
  unit: string;
  rate: number;
  costAdjustment: number;
  costAdjustmentMethod: number;
  rateAdjusted: number;
  unitCost: number;
  total: number;
  unitCostAdjusted: number;
  totalAdjusted: number;
  flags: CostItemFlags;
  grossTotal: number;
  grossUnitCost: number;
}
