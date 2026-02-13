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
export const EVENT_ED_CABLE_CHANGES_APPLIED = 'ED_Cable_ChangesApplied';
export const EVENT_ED_ARMOURED_CPC_TOGGLED = 'ED_ArmouredCPCToggled';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CD = 'ED_SetShouldOverrideCD';
export const EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED = 'ED_EarthFaultDisconnectionLimitModeToggled';
export const EVENT_ED_EURO_CLASS_SELECTED = 'ED_EuroClassSelected';
export const EVENT_ED_INTEGRAL_CPC_TOGGLED = 'ED_IntegralCPCToggled';
export const EVENT_ED_DESIGN_ALLOWANCE_WAS_CHANGED = 'ED_DesignAllowanceWasChanged';
export const EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_TYPE_CHANGED = 'ED_CableLengthDesignAllowanceTypeChanged';
export const EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_OVERRIDE_TOGGLED = 'ED_CableLengthDesignAllowanceOverrideToggled';
export const EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED = 'ED_NeutralConductorSizeSelected';
export const EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_METHOD_SELECTED = 'ED_NeutralConductorSizeMethodSelected';
export const EVENT_ED_SEPARATE_CPC_TOGGLED = 'ED_SeparateCPCToggled';
export const EVENT_ED_SEPARATE_CPC_MODE_TOGGLED = 'ED_SeparateCPCModeToggled';
export const EVENT_ED_CABLE_SIZE_AND_RATING_TOGGLED = 'ED_CableSizeAndRatingToggled';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CS = 'ED_SetShouldOverrideCS';
export const EVENT_ED_SET_SHOULD_OVERRIDE_CA = 'ED_SetShouldOverrideCA';
export const EVENT_ED_CABLE_TYPE_SELECTED = 'ED_CableTypeSelected';
export const EVENT_ED_DISTRIBUTION_BOARD_CHANGES_APPLIED = 'ED_DB_ChangesApplied';
export const EVENT_ED_LOAD_CHANGES_APPLIED = 'ED_Load_ChangesApplied';
export const EVENT_ED_PROTECTIVE_DEVICE_COMBINATION_CHANGES_APPLIED = 'ED_PDC_ChangesApplied';
export const EVENT_ED_SUPPLY_CHANGES_APPLIED = 'ED_Supply_ChangesApplied';
