/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const readId = 'id';
export const readName = 'attributeSets.item.data.name';
export const readManufacturerId = 'attributeSets.item.data.manufacturer';
export const readCategory = 'attributeSets.item.data.category';
export const readCatalogType = 'attributeSets.catalogArticle.data.Type';
export const readConnectionType =
  'attributeSets.catalogArticle.data.ConnectionType1';
export const readArticleNumber =
  'attributeSets.catalogArticle.data.ManufacturerArtNo';
export const readD1Description =
  'attributeSets.catalogArticle.data.Diameter1Description';
export const readD1 = 'attributeSets.catalogArticle.data.Diameter1';
export const readD2Description =
  'attributeSets.catalogArticle.data.Diameter2Description';
export const readD2 = 'attributeSets.catalogArticle.data.Diameter2';
export const readValveAngle = 'attributeSets.catalogArticle.data.ValveAngle';
export const readPressureStage =
  'attributeSets.catalogArticle.data.PressureStage';
export const readMaxPressureDiff =
  'attributeSets.catalogArticle.data.MaximumPressureDifference';
export const readMinTem =
  'attributeSets.catalogArticle.data.MinimumMediumTemperature';
export const readMaxTem =
  'attributeSets.catalogArticle.data.MaximumMediumTemperature';
export const readManufacturerName = 'attributeSets.item.data.name';
export const readGTIN = 'attributeSets.catalogArticle.data.GTIN';
export const readETIM = 'attributeSets.catalogArticle.data.ETIMArticleClass';
export const readSpecification =
  'attributeSets.catalogArticle.data.Specification';
export const readControlType = 'attributeSets.catalogArticle.data.ControlType';
export const readLength1 = 'attributeSets.catalogArticle.data.Length1';
export const readExternalLength1 =
  'attributeSets.catalogArticle.data.ExternalLength1';
export const readLength2 = 'attributeSets.catalogArticle.data.Length2';
export const readExternalLength2 =
  'attributeSets.catalogArticle.data.ExternalLength2';
export const readMotorPower = 'attributeSets.catalogArticle.data.MotorPower';
export const readNominalVolumeFlowRate =
  'attributeSets.catalogArticle.data.NominalVolumeFlowRate';
export const readDischargeHead =
  'attributeSets.catalogArticle.data.DischargeHead';

export const readImage = 'binaries.Icon.url';
export const readImage1 = 'binaries.icon.url';

export const readTrimbimUrl = 'binaries.ModelGeometryTrimBim.url';
export const readTrimbimUrl1 = 'binaries.modelGeometryTrimBim.url';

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
