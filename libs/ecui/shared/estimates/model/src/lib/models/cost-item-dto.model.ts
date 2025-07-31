/**
 * Interface representing cost item information, as received from the backend.
 */
export interface CostItemDto {
  code: string;
  costTypeId: string;
  costCenterId: string;
  jobCostCategoryId: string; // values
  costCategory: string; // values
  conversion: number; // Labor productivity;Equipment productivity;Subcontractor productivity;Material Conversion
  conversionAdjusted: number; // Labor Productivity - Adjusted;Equipment Productivity - Adjusted;Subcontractor Productivity - Adjusted;Material Conversion - Adjusted
  quantity: number; // Labor Hours;Equipment Hours;Subcontractor Hours;Material Quantity
  quantityAdjustment: number; // Labor Productivity Factor;Equipment Productivty Factor;Subcontractor Productivity Factor;Material Waste;Labor Factor;Equipment Factor
  quantityAdjustmentMethod: number;
  quantityAdjusted: number; // Labor Hours - Adjusted;Equipment Hours - Adjusted;Subcontractor Hours - Adjusted;Material Quantity - Adjusted;Labor Hours- factored;Equipment Hours factored
  unit: string; // Material Unit;
  rate: number; // Labor Rate;Equipment Rate;Material Price
  rateAdjusted: number; // Labor Rate - Adjusted;Equipment Rate - Adjusted;Material Price - Adjusted
  costAdjustment: number; // Labor Cost Adjustment;
  costAdjustmentMethod: number;
  unitCost: number; // Labor Unit Cost;Equipment Unit Cost;Subcontractor Unit Cost;Other Unit Cost;Material Unit Cost
  unitCostAdjusted: number; // Material Unit Cost - Adjusted;Equipment Unit Cost- Adjusted;
  total: number; // Labor Total;Equipment Total;Subcontractor Total;Other Total;Material Total
  totalAdjusted: number; // Labor Total - Adjusted;Equipment Total - Adjusted;Subcontractor Total - Adjusted;Other Total - Adjusted;Material Total - Adjusted
  grossTotal: number;
  grossUnitCost: number;
  flags: number; // costitem flags ;conversionFlags;Equipment Productivty Unit;Subcontractor Productivty Unit;Labor Productivty Unit
  labEqDatabaseId: string;
  labEqRateTableName: string;
  labEqRateTableColumnName: string;
}
