export interface IFeatureToggle {
  PriceSummary: boolean;
  IndirectLabor: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense: boolean;
  TruEst_SwissLicense: boolean;
  TruEst_MCAA_Labor: boolean;
  TruEst_Schedule_Items: boolean;
  TruEst_Takeoff_FullPricing: boolean;
  TruEst_TakeoffListMgmt: boolean;
  TruEst_Application_Settings: boolean;
  TruEst_Sites: boolean;
  TruEst_NewTakeoff: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_Summary: boolean;
  TruEst_Dev_BaseWBS: boolean;
  TruEst_Contracts: boolean;
  TruEst_Dev_EstimateExport: boolean;
  TruEst_PurchaseOrders: boolean;
  TruEst_Assemblies: boolean;
  TruEst_EditItem: boolean;
  TruEst_Contacts_Slider: boolean;
  TruEst_LMP: boolean;
  TruEst_Dev_BaseManageWBS: boolean;
  TruEst_NewApplicationNavigation: boolean;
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
  TruEst_TakeoffListMgmt: boolean;
  TruEst_Application_Settings: boolean;
  TruEst_Sites: boolean;
  TruEst_NewTakeoff: boolean;
  TruEst_NewGraphicalTakeoff: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_Hide_Systems: boolean;
  TruEst_Summary: boolean;
  TruEst_Dev_BaseWBS: boolean;
  TruEst_Contracts: boolean;
  TruEst_Dev_EstimateExport: boolean;
  TruEst_ServerlessConversion: boolean;
  TruEst_PurchaseOrders: boolean;
  TruEst_Assemblies: boolean;
  TruEst_EditItem: boolean;
  TruEst_Contacts_Slider: boolean;
  TruEst_LMP:boolean;
  TruEst_Dev_BaseManageWBS: boolean;
  TruEst_NewApplicationNavigation: boolean;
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
  TruEst_TakeoffListMgmt: false,
  TruEst_Application_Settings: false,
  TruEst_Sites: false,
  TruEst_NewTakeoff: false,
  TruEst_NewGraphicalTakeoff: false,
  TruEst_Dev_SetCountLength: false,
  TruEst_Hide_Systems: false,
  TruEst_Summary: false,
  TruEst_Dev_BaseWBS: false,
  TruEst_Contracts: false,
  TruEst_Dev_EstimateExport: false,
  TruEst_ServerlessConversion: false,
  TruEst_PurchaseOrders: false,
  TruEst_Assemblies: false,
  TruEst_EditItem: false,
  TruEst_Contacts_Slider: false,
  TruEst_LMP: false,
  TruEst_Dev_BaseManageWBS: false,
  TruEst_NewApplicationNavigation: false
};
