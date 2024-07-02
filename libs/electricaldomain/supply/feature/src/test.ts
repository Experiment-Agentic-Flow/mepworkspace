// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js';

import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { FaultLevelOptions, NumberOptions, VoltageDropMode, VoltageDropSettingsOptions, VoltageDropSupplyType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyFacade } from '../../data-access/src/lib/+state/supply.facade';
import { EMPTY, of } from 'rxjs';
import { ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());

export const dummyNumberOpts: NumberOptions = {
    available: true,
    additionalInfo: '',
    decimalPlaces: 1,
    maxValue: 440,
    maxValueInclusive: true,
    minValue: 230,
    minValueInclusive: true,
    notAvailableReason: ''
}

let supply: ViewSupply = {
    phaseFaultLevels: { faultCurrent: 0.01, powerFactor: 0.95, re: 0.2, xe: 0.08, ze: 0.23 },
    earthFaultLevels: { faultCurrent: 0.01, powerFactor: 0.95, re: 0.2, xe: 0.08, ze: 0.23 },
    voltageDropSettings: { addAdditionalDropAllowance: false, limitsPercent: 5, supplyType: VoltageDropSupplyType.Private, voltageDropMode: VoltageDropMode.Standard }
}

let faultLevelOpts: FaultLevelOptions = {
    faultCurrent: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, notAvailableReason: '' },
    powerFactor: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, notAvailableReason: '' },
    re: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, notAvailableReason: '' },
    xe: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, notAvailableReason: '' },
    ze: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, notAvailableReason: '' },
}

let voltageDropSettingsOpts: VoltageDropSettingsOptions = {
    addAdditionalDropAllowance: { available: true, notAvailableReason: '' },
    limitsPercent: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 100, maxValueInclusive: true, minValue: 1, minValueInclusive: true, notAvailableReason: '' },
    minVoltageDropLimits: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 400, maxValueInclusive: true, minValue: 10, minValueInclusive: true, notAvailableReason: '' },
    supplyType: { available: true, availableOptions: [], notAvailableReason: '' },
    voltageDropLimits: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 400, maxValueInclusive: true, minValue: 10, minValueInclusive: true, notAvailableReason: '' },
    voltageDropMode: { available: true, availableOptions: [], notAvailableReason: '' }
}

export const supplyFacade: Partial<SupplyFacade> = {}
supplyFacade.fetchedSupply$ = of(supply);
supplyFacade.fetchedPhaseFaultLevelsOptions$ = of(faultLevelOpts);
supplyFacade.fetchedEarthFaultLevelsOptions$ = of(faultLevelOpts);;
supplyFacade.fetchedSystemEarthingOptions$ = EMPTY;
supplyFacade.fetchedVoltageDropSettingOptions$ = EMPTY;
supplyFacade.fetchedVoltageDropSettingOptions$ = of(voltageDropSettingsOpts);



