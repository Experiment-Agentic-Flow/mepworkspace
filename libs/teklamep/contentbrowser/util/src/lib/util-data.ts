/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// diameter consts
export const noPropValue = '-';
export const stringEmpty = '';
export const inchUnit = 'Inch';
export const mmUnit = 'Milimeter';
export const dnUnit = 'DN';
export const barUnit = ' bar';

export const stabiContributorName = 'stabi';

export const inchesDataBaseExtension = "''";
export const mmExtension = ' mm';

export const displayDnDiameters = (value: string) => value.replace(/[^0-9](?=[0-9])/g, '$& ');

export const displayInchesDiameters = (value: string) => value.replace(inchesDataBaseExtension, ' in');

export const displayMilimetersDiameters = (value: string) => `${value}${mmExtension}`;

export const displayDifferentialPressureUnit = (value: string) => `${value}${barUnit}`;

