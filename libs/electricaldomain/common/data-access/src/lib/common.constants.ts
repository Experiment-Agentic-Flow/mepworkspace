import { InjectionToken } from "@angular/core";
import { ProviderUiConfig } from "./common.models";

export const Phase: string = 'Phase';
export const Earth: string = 'Earth';

export const ConnectionAndVoltage: string = 'ConnectionAndVoltage';
export const VoltageDropSettings: string = 'VoltageDropSettings';
export const limitPercent: string = 'limitPercent';
export const limitVoltage: string = 'limitVoltage';
export const minVoltage: string = 'minVoltage';

export const FaultConditions: string = 'FaultConditions';
export const FaultLevels: string = 'FaultLevels';
export const phaseFaultLevel: string = 'phaseFaultLevel';
export const earthFaultLevel: string = 'earthFaultLevel';

export const customerConfigRoute = "custcfg";
export const supportedClientCfgs = ["nova"];
export const UICONFIG_TOKEN = new InjectionToken<ProviderUiConfig>('');
