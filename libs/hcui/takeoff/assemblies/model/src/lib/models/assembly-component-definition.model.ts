import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

/// Definition of a component that makes up an assembly, as returned by the ELI (Estimate Line Item) service.
///
/// This model represents the payload shape returned from the remote ELI API when fetching an assembly definition.
// It contains all necessary information to perform takeoff calculations for the component, such as labor and price details.
///
/// Remark: Do not extend this type with UI-specific concerns (for example transient flags, view-state fields).
export type AssemblyComponentDefinition = {
  calculationBase: CalculationBaseType;
  catalog: string;
  catalogNumber?: string;
  color?: string;
  discountMultiplier: number;
  finish?: string;
  installationType?: string;
  itemDescription: string;
  itemFrequency: number;
  itemId: string;
  itemQuantity: number;
  itemType?: string;
  labor: number;
  laborOrigin: LaborOrigin;
  laborQuantity: number;
  laborType?: LaborUnits;
  laborValues?: Record<string, number>;
  manufacturer?: string;
  material?: string;
  measureType: ItemMeasureType;
  netPrice: number;
  origin: Origin;
  priceOrigin: PriceOrigin;
  priceQuantity: number;
  sizes?: string[];
  sizeString?: string;
  tsi?: string;
  unitPrice: number;
  upc?: string;
};
