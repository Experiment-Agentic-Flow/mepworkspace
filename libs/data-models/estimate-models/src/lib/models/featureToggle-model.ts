export interface IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense: boolean;
  TruEst_SwissLicense: boolean;
  TruEst_MCAA_Labor: boolean;
  TruEst_Schedule_Items: boolean;
  TruEst_Takeoff_FullPricing: boolean;
  TRUEST_ITEMMANAGER: boolean;
  TruEst_TakeoffListMgmt: boolean;
  TruEst_Application_Settings: boolean;
  TruEst_Dev_ShowSwissRegion: boolean;
  TruEst_ContentSearch: boolean;
  TruEst_IndustrySetting: boolean;
  TruEst_Contacts:boolean;
  TruEst_NewTakeoff: boolean;
  TruEst_Terms: boolean;
  TruEst_Dev_SetCountLength: boolean;
}

export class FeatureToggleData implements IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruestEventLog: boolean;
  TruEst_UKLicense: boolean;
  TruEst_SwissLicense: boolean;
  TruEst_MCAA_Labor: boolean;
  TruEst_Schedule_Items: boolean;
  TruEst_Takeoff_FullPricing: boolean;
  TRUEST_ITEMMANAGER: boolean;
  TruEst_TakeoffListMgmt: boolean;
  TruEst_Application_Settings: boolean;
  TruEst_Dev_ShowSwissRegion: boolean;
  TruEst_ContentSearch: boolean;
  TruEst_IndustrySetting: boolean;
  TruEst_Contacts:boolean;
  TruEst_CompanySetting: boolean;
  TruEst_NewTakeoff: boolean;
  TruEst_Terms: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_Hide_Systems: boolean;
}

export const initialFeatureData: FeatureToggleData = {
  PriceSummary: false,
  IndirectLabor: false,
  BreakdownFactor: false,
  TruestEventLog: false,
  TruEst_UKLicense: false,
  TruEst_SwissLicense: false,
  TruEst_MCAA_Labor: false,
  TruEst_Schedule_Items: false,
  TruEst_Takeoff_FullPricing: false,
  TRUEST_ITEMMANAGER: false,
  TruEst_TakeoffListMgmt: false,
  TruEst_Application_Settings: false,
  TruEst_Dev_ShowSwissRegion: false,
  TruEst_ContentSearch: false,
  TruEst_IndustrySetting: false,
  TruEst_Contacts:false,
  TruEst_CompanySetting: false,
  TruEst_NewTakeoff: false,
  TruEst_Terms: false,
  TruEst_Dev_SetCountLength: false,
  TruEst_Hide_Systems: false
};
