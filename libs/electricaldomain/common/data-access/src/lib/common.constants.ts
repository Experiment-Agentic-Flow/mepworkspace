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
export const EVENT_ARMOURED_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED = 'Armoured Circuit Protective Conductor Toggled';
export const EVENT_SET_SHOULD_OVERRIDE_CD = 'Set should override CD';
export const EVENT_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED = 'Earth Fault Disconnection Limit Mode Toggled';
export const EVENT_EURO_CLASS_SELECTED = 'Euro Class Selected';
export const EVENT_INTEGRAL_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED = 'Integral Circuit Protective Conductor Toggled';
export const EVENT_DESIGN_ALLOWANCE_WAS_CHANGED = 'Design allowance was changed';
export const EVENT_CABLE_LENGTH_DESIGN_ALLOWANCE_TYPE_CHANGED = 'Cable Length Design Allowance Type Changed';
export const EVENT_CABLE_LENGTH_DESIGN_ALLOWANCE_OVERRIDE_TOGGLED = 'Cable Length Design Allowance Override Toggled';
export const EVENT_NEUTRAL_CONDUCTOR_SIZE_SELECTED = 'Neutral Conductor Size Selected';
export const EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED = 'Separate Circuit Protective Conductor Toggled';
export const EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_MODE_TOGGLED = 'Separate Circuit Protective Conductor Mode Toggled';
export const EVENT_CABLE_SIZE_AND_RATING_TOGGLED = 'Cable Size and Rating Toggled';
export const EVENT_SET_SHOULD_OVERRIDE_CS = 'Set should override CS';
export const EVENT_SET_SHOULD_OVERRIDE_CA = 'Set should override CA';
export const EVENT_CABLE_TYPE_SELECTED = 'Cable Type Selected';
export const EVENT_ED_DISTRIBUTION_BOARD_CHANGES_APPLIED = 'ED_DistributionBoard_Changes_Applied';
export const EVENT_ED_LOAD_CHANGES_APPLIED = 'ED_Load_Changes_Applied';
export const EVENT_ED_PROTECTIVE_DEVICE_COMBINATION_CHANGES_APPLIED = 'ED_ProtectiveDeviceCombination_Changes_Applied';
export const EVENT_ED_SUPPLY_CHANGES_APPLIED = 'ED_Supply_Changes_Applied';
export const EVENT_CL_CHANGE_DISTRIBUTION_BOARD_TYPE = 'CL_ChangeDistributionBoardType';
export const EVENT_CREATE_ESTIMATE_INDUSTRY = 'aptrinsicConstants.createEstimateIndustry';
