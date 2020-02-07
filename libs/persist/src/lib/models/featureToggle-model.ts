export interface IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;
  TruEst_Schedule_Items: boolean;
  TruEst_Takeoff_FullPricing: boolean;
  TruEst_UKTest: boolean; //remove before merge to develop
  TruEst_USTest: boolean; //remove before merge to develop
}

export class FeatureToggleData implements IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruestEventLog: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;
  TruEst_Schedule_Items: boolean;
  TruEst_Takeoff_FullPricing: boolean;
  TruEst_UKTest: boolean;
  TruEst_USTest: boolean;
}

export const initialFeatureData: FeatureToggleData = {
  PriceSummary: false,
  IndirectLabor: false,
  BreakdownFactor: false,
  TruestEventLog: false,
  TruEst_UKLicense: false,
  TruEst_Drawings_PhysicalDrawingList: false,
  TruEst_MCAA_Labor: false,
  TruEst_Schedule_Items: false,
  TruEst_Takeoff_FullPricing: false,
  TruEst_UKTest: false,
  TruEst_USTest: false
}
