// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js';

import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
export const defNumberOptions : NumberOptions = {additionalInfo:'', available: false, decimalPlaces: 1, maxValue: 1, 
    maxValueInclusive: false, minValue: 0, minValueInclusive: true, notAvailableReason: '',
    selectAlternativeStep: 1, preferredAlternativeValue: 0
}
export const designAllowancePercentageNumberOptions : NumberOptions = {
    additionalInfo:'', 
    available: true, 
    decimalPlaces: 3, 
    maxValue: 100, 
    maxValueInclusive: true, 
    minValue: 0, 
    minValueInclusive: true,
    notAvailableReason: '',
    selectAlternativeStep: 1, 
    preferredAlternativeValue: 0
}

export const designAllowanceMeterNumberOptions : NumberOptions = {
    additionalInfo:'', 
    available: true, 
    decimalPlaces: 3, 
    maxValue: 10000, 
    maxValueInclusive: true, 
    minValue: 0, 
    minValueInclusive: true,
    notAvailableReason: '',
    selectAlternativeStep: 1, 
    preferredAlternativeValue: 0
}

export const soilThermalResistivityNumberOptions : NumberOptions = {
    minValue: 0.8, 
    minValueInclusive: true,
    maxValue: 2.5, 
    maxValueInclusive: true,
    available: true, 
    notAvailableReason: '',
    decimalPlaces: 1, 
    selectAlternativeStep: 0.1,
    preferredAlternativeValue: 1, 
    additionalInfo: ''
}