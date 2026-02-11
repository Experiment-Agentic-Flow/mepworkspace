import { InjectionToken } from "@angular/core";
import { ProviderUiConfig } from "./common.models";

// Supported languages
export const languageDutch = 'nl';
export const languageGerman = 'de';
export const languageEnglishGB = 'en-GB';
export const languageEnglish = 'en';

export const customerConfigRoute = "custcfg";
export const UICONFIG_TOKEN = new InjectionToken<ProviderUiConfig>('');
export const supportedClientCfgs = ["nova"];

export const Phase: string = 'Phase';
export const Earth: string = 'Earth';

export const Details: string = 'Details';

export const ConnectionAndVoltage: string = 'ConnectionAndVoltage';
export const VoltageDropSettings: string = 'VoltageDropSettings';
export const limitPercent: string = 'limitPercent';
export const limitVoltage: string = 'limitVoltage';
export const minVoltage: string = 'minVoltage';

export const FaultConditions: string = 'FaultConditions';
export const FaultLevels: string = 'FaultLevels';
export const phaseFaultLevel: string = 'phaseFaultLevel';
export const earthFaultLevel: string = 'earthFaultLevel';

export const BoardLoadingMethod: string = 'BoardLoadingMethod';

export const DemandThreshold: string = 'DemandThreshold';
export const localDemandThreshold: string = 'localDemandThreshold';

export const Diversity: string = 'Diversity';
export const manualDiversityL1 = 'manualDiversityL1';
export const manualDiversityL2 = 'manualDiversityL2';
export const manualDiversityL3 = 'manualDiversityL3';
export const loadCurrentL1 = 'loadCurrentL1';
export const loadCurrentL2 = 'loadCurrentL2';
export const loadCurrentL3 = 'loadCurrentL3';
export const powerFactorL1 = 'powerFactorL1';
export const powerFactorL2 = 'powerFactorL2';
export const powerFactorL3 = 'powerFactorL3';
export const thirdHarmonicL1 = 'thirdHarmonicL1';
export const thirdHarmonicL2 = 'thirdHarmonicL2';
export const thirdHarmonicL3 = 'thirdHarmonicL3';

export const NoOfWays: string = 'NoOfWays';
export const noOfWays: string = 'noOfWays';

export const VoltageDropReserve: string = 'VoltageDropReserve';
export const voltageDropReserveInPercent: string = 'voltageDropReserveInPercent';

export const noExternalNavRequired: string = 'noExternalNavRequired';

// Gainsight Tracking Event Names
export const EVENT_ED_CABLE_CHANGES_APPLIED = 'ED_Cable_Changes_Applied';
export const EVENT_ED_ARMOURED_CPC_TOGGLED = 'ED_Armoured_CPC_Toggled';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CD = 'ED_Set_should_override_CD';
export const EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED = 'ED_Earth_Fault_Disconnection_Limit_Mode_Toggled';
export const EVENT_ED_EURO_CLASS_SELECTED = 'ED_Euro_Class_Selected';
export const EVENT_ED_INTEGRAL_CPC_TOGGLED = 'ED_Integral_CPC_Toggled';
export const EVENT_ED_DESIGN_ALLOWANCE_WAS_CHANGED = 'ED_Design_allowance_was_changed';
export const EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_TYPE_CHANGED = 'ED_Cable_Length_Design_Allowance_Type_Changed';
export const EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_OVERRIDE_TOGGLED = 'ED_Cable_Length_Design_Allowance_Override_Toggled';
export const EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED = 'ED_Neutral_Conductor_Size_Selected';
export const EVENT_ED_SEPARATE_CPC_TOGGLED = 'ED_Separate_CPC_Toggled';
export const EVENT_ED_SEPARATE_CPC_MODE_TOGGLED = 'ED_Separate_CPC_Mode_Toggled';
export const EVENT_ED_CABLE_SIZE_AND_RATING_TOGGLED = 'ED_Cable_Size_and_Rating_Toggled';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CS = 'ED_Set_should_override_CS';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CA = 'ED_Set_should_override_CA';
export const EVENT_ED_CABLE_TYPE_SELECTED = 'ED_Cable_Type_Selected';
export const EVENT_ED_DISTRIBUTION_BOARD_CHANGES_APPLIED = 'ED_DistributionBoard_Changes_Applied';
export const EVENT_ED_LOAD_CHANGES_APPLIED = 'ED_Load_Changes_Applied';
export const EVENT_ED_PROTECTIVE_DEVICE_COMBINATION_CHANGES_APPLIED = 'ED_ProtectiveDeviceCombination_Changes_Applied';
export const EVENT_ED_SUPPLY_CHANGES_APPLIED = 'ED_Supply_Changes_Applied';