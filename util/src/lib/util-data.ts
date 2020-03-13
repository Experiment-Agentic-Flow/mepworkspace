/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const readId = 'id';
export const readName = 'attributeSets.item.data.name';
export const readManufacturerId = 'attributeSets.item.data.manufacturer';
export const readCategory = 'attributeSets.item.data.category';
export const readCatalogType = 'attributeSets.catalogArticle.data.type';
export const readConnectionType =
  'attributeSets.catalogArticle.data.connectionType1';
export const readArticleNumber =
  'attributeSets.catalogArticle.data.manufacturerArtNo';
export const readD1Description =
  'attributeSets.catalogArticle.data.diameter1Description';
export const readD1 = 'attributeSets.catalogArticle.data.diameter1';
export const readD2Description =
  'attributeSets.catalogArticle.data.diameter2Description';
export const readD2 = 'attributeSets.catalogArticle.data.diameter2';
export const readValveAngle = 'attributeSets.catalogArticle.data.valveAngle';
export const readPressureStage =
  'attributeSets.catalogArticle.data.pressureStage';
export const readMaxPressureDiff =
  'attributeSets.catalogArticle.data.maximumPressureDifference';
export const readMinTem =
  'attributeSets.catalogArticle.data.minimumMediumTemperature';
export const readMaxTem =
  'attributeSets.catalogArticle.data.maximumMediumTemperature';
export const readManufacturerName = 'attributeSets.item.data.name';
export const readGTIN = 'attributeSets.catalogArticle.data.gtin';
export const readETIM = 'attributeSets.catalogArticle.data.etimArticleClass';
export const readSpecification =
  'attributeSets.catalogArticle.data.specification';
export const readControlType = 'attributeSets.catalogArticle.data.controlType';
export const readLength1 = 'attributeSets.catalogArticle.data.length1';
export const readExternalLength1 =
  'attributeSets.catalogArticle.data.externalLength1';
export const readLength2 = 'attributeSets.catalogArticle.data.length2';
export const readExternalLength2 =
  'attributeSets.catalogArticle.data.externalLength2';
export const readMotorPower = 'attributeSets.catalogArticle.data.motorPower';
export const readNominalVolumeFlowRate =
  'attributeSets.catalogArticle.data.nominalVolumeFlowRate';
export const readDischargeHead =
  'attributeSets.catalogArticle.data.dischargeHead';

export const readImage = 'binaries.icon.url';

export const readTrimbimUrl = 'binaries.modelGeometryTrimBim.url';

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
