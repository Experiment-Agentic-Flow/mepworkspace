export enum AdjustmentMethod {
  None = 0,
  Multiply = 1,
  MarkupPercent = 2,
  MarkupAmount = 3,
  DiscountPercent = 4,
  DiscountAmount = 5,
  MarginPercent = 6,
}

export enum CostItemFlags {
  None = 0,
  showConversionInverted = 1,
}

export enum ConversionUnitKey {
  TimePerQty = 'T/Q',
  QtyPerTime = 'Q/T',
}

export enum CostTypeFlags {
  None = 0,
  ConversionZeroIsOne = 1,
  ConversionDoNotRecalc = 2,
  QuantityIsNotTotalizable = 4,
  HasRate = 8,
  HasUnit = 16,
  IsDefaultCostType = 64,
}

export enum CostCategory {
  None = '',
  Labor = 'labor',
  Material = 'material',
  Equipment = 'equipment',
  Subcontractor = 'subcontractor',
  Other = 'other',
}
