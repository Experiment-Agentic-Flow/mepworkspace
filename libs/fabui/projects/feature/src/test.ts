import { Component } from '@angular/core';
import { jest } from '@jest/globals';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

const originalConsoleLog = console.log;
const originalConsoleWarn = console.warn;

const shouldSuppressConsole = (message: unknown): boolean => {
  if (typeof message !== 'string') {
    return false;
  }
  return (
    message.includes('Inferno is in development mode.') ||
    message.includes('DevExtreme: Unable to Locate a Valid License Key.') ||
    message.includes('W0019 - DevExtreme: Unable to Locate a Valid License Key.')
  );
};

console.log = (...args: unknown[]) => {
  if (shouldSuppressConsole(args[0])) {
    return;
  }
  originalConsoleLog(...args);
};

console.warn = (...args: unknown[]) => {
  if (shouldSuppressConsole(args[0])) {
    return;
  }
  originalConsoleWarn(...args);
};

const createModusStub = (selector: string) => Component({ selector, standalone: true, template: '' })(class {});

jest.mock('@trimble-oss/moduswebcomponents-angular', () => ({
  ModusWcAccordion: createModusStub('modus-wc-accordion'),
  ModusWcBadge: createModusStub('modus-wc-badge'),
  ModusWcButton: createModusStub('modus-wc-button'),
  ModusWcButtonGroup: createModusStub('modus-wc-button-group'),
  ModusWcCheckbox: createModusStub('modus-wc-checkbox'),
  ModusWcChip: createModusStub('modus-wc-chip'),
  ModusWcCollapse: createModusStub('modus-wc-collapse'),
  ModusWcDate: createModusStub('modus-wc-date'),
  ModusWcDropdownMenu: createModusStub('modus-wc-dropdown-menu'),
  ModusWcFileDropzone: createModusStub('modus-wc-file-dropzone'),
  ModusWcIcon: createModusStub('modus-wc-icon'),
  ModusWcInputFeedback: createModusStub('modus-wc-input-feedback'),
  ModusWcInputLabel: createModusStub('modus-wc-input-label'),
  ModusWcMenu: createModusStub('modus-wc-menu'),
  ModusWcMenuItem: createModusStub('modus-wc-menu-item'),
  ModusWcProgress: createModusStub('modus-wc-progress'),
  ModusWcRadio: createModusStub('modus-wc-radio'),
  ModusWcSelect: createModusStub('modus-wc-select'),
  ModusWcSkeleton: createModusStub('modus-wc-skeleton'),
  ModusWcSwitch: createModusStub('modus-wc-switch'),
  ModusWcTextInput: createModusStub('modus-wc-text-input'),
}));
