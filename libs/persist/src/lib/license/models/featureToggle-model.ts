export interface IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense:boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;

}


export class FeatureToggleData implements IFeatureToggle {
  PriceSummary: boolean;  
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruestEventLog: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Drawings_PhysicalDrawingList: boolean;
  TruEst_MCAA_Labor: boolean;
}
