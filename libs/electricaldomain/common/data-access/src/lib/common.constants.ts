import { InjectionToken } from '@angular/core';
import { ProviderUiConfig } from './common.models';

// Supported languages
export const languageDutch = 'nl';
export const languageGerman = 'de';
export const languageEnglishGB = 'en-GB';
export const languageEnglish = 'en';

export const customerConfigRoute = 'custcfg';
export const UICONFIG_TOKEN = new InjectionToken<ProviderUiConfig>('');
export const supportedClientCfgs = ['nova'];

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
export const EVENT_ED_APPLY_BUTTON_PRESSED = 'ED_ApplyButtonPressed';
export const EVENT_ED_COMPONENT_CHANGE_CABLE = 'ED_ComponentChange_Cable';
export const EVENT_ED_PD_EDITOR = 'ED_PD_Editor';
export const EVENT_ED_PD_SELECTOR = 'ED_PD_Selector';

export const OCPD = 'OCPD';
export const RCD = 'RCD';
export const AFDD = 'AFDD';
