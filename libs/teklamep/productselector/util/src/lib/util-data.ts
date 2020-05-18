/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const noImage = 'assets/no-image.png';
export const pumpBaseCategory = 'pump';

// electrical valves, endpiece valves, radiator valve
export const valvesSubcategories: string[] = [
  'VALVE',
  // 'BALANCINGCONTROLVALVE',
  'BALANCINGVALVE',
  'BALLVALVE',
  'BUTTERFLYVALVE',
  // 'FOOTVALVE',
  'NONRETURNVALVE',
  'THREEWAYVALVE'
  // 'TESTANDDRAINVALVE',
  // 'SAFETYVALVE'
];

export const pumpsSubcategories: string[] = [
  'DOUBLEPUMP',
  'PUMP',
  'FOUNDATIONPUMP'
];

// Css classes
export const selectedItemCss = 'selected-item';
export const stateDisabled = 'dx-state-disabled';
export const dropdownContent =
  '.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content';
export const redMarginDropdown = 'red-margins';
export const noTopMarginDropdown = 'no-top-margin';

// diameter consts
export const noPropValue = '-';
export const stringEmpty = '';
export const inchUnit = 'Inch';
export const mmUnit = 'Milimeter';
export const dnUnit = 'DN';

export const inchesDataBaseExtension = '\'\'';
export const mmExtension = ' mm';

export const displayDnDiameters = (value: string) =>
  value.replace(/[^0-9](?=[0-9])/g, '$& ');

export const displayInchesDiameters = (value: string) =>
  value.replace(inchesDataBaseExtension, ' in');

export const keyCodes = {
  Tab: 9
};
