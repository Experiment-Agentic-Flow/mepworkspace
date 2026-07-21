globalThis.ngJest = {
  testEnvironmentOptions: {
    errorOnUnknownElements: true,
    errorOnUnknownProperties: true,
  },
};
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();
import {
  NumberOptions,
  VoltageDropSupplyType,
  VoltageDropMode,
  FaultLevelOptions,
  VoltageDropSettingsOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of, EMPTY } from 'rxjs';
import { SupplyFacade } from '../../data-access/src/lib/+state/supply.facade';
import { ViewSupply } from '../../data-access/src/lib/+state/supply.models';

export const dummyNumberOpts: NumberOptions = {
  available: true,
  additionalInfo: '',
  decimalPlaces: 1,
  maxValue: 440,
  maxValueInclusive: true,
  minValue: 230,
  minValueInclusive: true,
  selectAlternativeStep: 1,
  preferredAlternativeValue: 230,
  notAvailableReason: '',
};

let supply: ViewSupply = {
  phaseFaultLevels: { faultCurrent: 0.01, powerFactor: 0.95, re: 0.2, xe: 0.08, ze: 0.23 },
  earthFaultLevels: { faultCurrent: 0.01, powerFactor: 0.95, re: 0.2, xe: 0.08, ze: 0.23 },
  voltageDropSettings: {
    addAdditionalDropAllowance: false,
    limitsPercent: 5,
    supplyType: VoltageDropSupplyType.Private,
    voltageDropMode: VoltageDropMode.Standard,
  },
};

let faultLevelOpts: FaultLevelOptions = {
  faultCurrent: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 1,
    maxValueInclusive: true,
    minValue: 0.02,
    minValueInclusive: true,
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 0.02,
    notAvailableReason: '',
  },
  powerFactor: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 1,
    maxValueInclusive: true,
    minValue: 0.02,
    minValueInclusive: true,
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 0.02,
    notAvailableReason: '',
  },
  re: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 1,
    maxValueInclusive: true,
    minValue: 0.02,
    minValueInclusive: true,
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 0.02,
    notAvailableReason: '',
  },
  xe: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 1,
    maxValueInclusive: true,
    minValue: 0.02,
    minValueInclusive: true,
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 0.02,
    notAvailableReason: '',
  },
  ze: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 1,
    maxValueInclusive: true,
    minValue: 0.02,
    minValueInclusive: true,
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 0.02,
    notAvailableReason: '',
  },
};

let voltageDropSettingsOpts: VoltageDropSettingsOptions = {
  addAdditionalDropAllowance: { available: true, notAvailableReason: '' },
  limitsPercent: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 100,
    maxValueInclusive: true,
    minValue: 1,
    minValueInclusive: true,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    notAvailableReason: '',
  },
  minVoltageDropLimits: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 400,
    maxValueInclusive: true,
    minValue: 10,
    minValueInclusive: true,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 10,
    notAvailableReason: '',
  },
  supplyType: { available: true, availableOptions: [], notAvailableReason: '' },
  voltageDropLimits: {
    additionalInfo: '',
    available: true,
    decimalPlaces: 2,
    maxValue: 400,
    maxValueInclusive: true,
    minValue: 10,
    minValueInclusive: true,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 10,
    notAvailableReason: '',
  },
  voltageDropMode: { available: true, availableOptions: [], notAvailableReason: '' },
};

export const supplyFacade: Partial<SupplyFacade> = {};
supplyFacade.fetchedSupply$ = of(supply);
supplyFacade.fetchedSystemEarthingOptions$ = EMPTY;
supplyFacade.fetchedVoltageDropSettingOptions$ = EMPTY;
supplyFacade.fetchedVoltageDropSettingOptions$ = of(voltageDropSettingsOpts);
supplyFacade.nominalSinglePhaseVoltage$ = of(230);
supplyFacade.phaseFaultLevelsOptions$ = of(faultLevelOpts);
supplyFacade.earthFaultLevelsOptions$ = of(faultLevelOpts);
