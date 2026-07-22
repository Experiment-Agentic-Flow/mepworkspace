import { EstimatingEntity } from './estimating-entity';

export class CostTypeBase extends EstimatingEntity {
  public name: string;
  public code: string;
  public conversionFlags: number; // need to rename to costTypeFlags

  public quantityAdjustmentMethod: number;
  public costAdjustmentMethod: number;

  public displayNameCode: string;
  public displayNameRateTableDatabaseName: string;
  public displayNameRateTableName: string;
  public displayNameRateTableColumnName: string;
  public displayNameConversion: string;
  public displayNameConversionAdjusted: string;
  public displayNameConversionUnit: string;
  public displayNameQuantity: string;
  public displayNameQuantityAdjustment: string;
  public displayNameQuantityAdjustmentMethod: string;
  public displayNameQuantityAdjusted: string;
  public displayNameUnit: string;
  public displayNameRate: string;
  public displayNameCostAdjustment: string;
  public displayNameCostAdjustmentMethod: string;
  public displayNameRateAdjusted: string;
  public displayNameUnitCost: string;
  public displayNameUnitCostAdjusted: string;
  public displayNameTotal: string;
  public displayNameTotalAdjusted: string;
  public displayNameGrossUnitCost: string;
  public displayNameGrossTotal: string;
  public iconName: string;
  public costCategory: string;
}
