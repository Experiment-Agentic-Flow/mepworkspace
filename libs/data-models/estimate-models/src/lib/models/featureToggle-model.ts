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
  TruEst_NewTakeoff: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_Dev_BaseWBS: boolean;
  TruEst_Assemblies: boolean;
  TruEst_Contacts_Slider: boolean;
  TruEst_LMP: boolean;
  TruEst_Dev_BaseManageWBS: boolean;
  TruEst_NewApplicationNavigation: boolean;
  TruEst_ContractManagement: boolean;
  TruEst_ServerSideCalculations: boolean;
  TruEst_Dev_NewTakeoffNAMech: boolean;
  TruEst_Dev_EditCustomItems: boolean;
  TruEst_LC_Settings: boolean;
  TruEst_LC_Features: boolean;
  TruEst_ImportFavourites: boolean;
  TruEst_CustomizeAssembly: boolean;
  TruEst_LC_IsometricScale: boolean;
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
  TruEst_NewCanvasFramework: boolean;
  TruEst_NewTakeoff: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_Hide_Systems: boolean;
  TruEst_Dev_BaseWBS: boolean;
  TruEst_Assemblies: boolean;
  TruEst_Contacts_Slider: boolean;
  TruEst_LMP: boolean;
  TruEst_Dev_BaseManageWBS: boolean;
  TruEst_NewApplicationNavigation: boolean;
  TruEst_ContractManagement: boolean;
  TruEst_ServerSideCalculations: boolean;
  TruEst_Dev_NewTakeoffNAMech: boolean;
  TruEst_Dev_EditCustomItems: boolean;
  TruEst_LC_Settings: boolean;
  TruEst_LC_Features: boolean;
  TruEst_ImportFavourites: boolean;
  TruEst_CustomizeAssembly: boolean;
  TruEst_LC_IsometricScale: boolean;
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
  TruEst_NewCanvasFramework: false,
  TruEst_NewTakeoff: false,
  TruEst_Dev_SetCountLength: false,
  TruEst_Hide_Systems: false,
  TruEst_Dev_BaseWBS: false,
  TruEst_Assemblies: false,
  TruEst_Contacts_Slider: false,
  TruEst_LMP: false,
  TruEst_Dev_BaseManageWBS: false,
  TruEst_NewApplicationNavigation: false,
  TruEst_ContractManagement: false,
  TruEst_ServerSideCalculations: false,
  TruEst_Dev_NewTakeoffNAMech: false,
  TruEst_Dev_EditCustomItems: false,
  TruEst_LC_Settings: false,
  TruEst_LC_Features: false,
  TruEst_ImportFavourites: false,
  TruEst_CustomizeAssembly: false,
  TruEst_LC_IsometricScale : false
};
