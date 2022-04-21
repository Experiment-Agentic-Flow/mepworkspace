/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// diameter consts
export const noPropValue = '-';
export const stringEmpty = '';
export const inchUnit = 'Inch';
export const mmUnit = 'Milimeter';
export const dnUnit = 'DN';

export const stabiContributorName = 'stabi';
export const materiaContributorName = 'materia';

export const inchesDataBaseExtension = "''";
export const mmExtension = ' mm';
export const pnExtension = 'PN ';
export const barUnitExtension = ' bar';

const specialCharacters = new RegExp(/([_,.:;-])/g);

export const displayDnDiameters = (value: string) => value.replace(/[^0-9](?=[0-9])/g, '$& ');

export const displayInchesDiameters = (value: string) => value.replace(inchesDataBaseExtension, ' in');

export const displayMilimetersDiameters = (value: string) => `${value}${mmExtension}`;

export const displayDifferentialPressureUnit = (value: string) => `${value}${barUnitExtension}`;

export const displayPNPressureStage = (value: string) => `${pnExtension}${value}`;

export const getDiameterGroupName = (itemName: string) =>
  itemName.includes(dnUnit) ? dnUnit : itemName.includes(inchesDataBaseExtension) ? inchUnit : mmUnit;

export const getDiameterDisplayName = (itemName: string) =>
  itemName.includes(dnUnit)
    ? displayDnDiameters(itemName)
    : itemName.includes(inchesDataBaseExtension)
    ? displayInchesDiameters(itemName)
    : displayMilimetersDiameters(itemName);

export const getLowerCaseDisplayName = (itemName: string) => {
  return itemName[0].toUpperCase() + itemName.slice(1).replace(specialCharacters, ' ').toLowerCase();
};