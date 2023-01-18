/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// diameters attributes
export const diameter1Description = 'diameter1Description';
export const diameter1 = 'diameter1';
export const diameter1Nominal = 'diameter1Nominal';
export const diameter2Description = 'diameter2Description';
export const diameter2 = 'diameter2';
export const diameter3Description = 'diameter3Description';
export const diameter3 = 'diameter3';
export const diameter4Description = 'diameter4Description';
export const diameter4 = 'diameter4';
export const connectingElemDiameterDescription = 'connectingElementDiameterDescription';
export const connectingElemDiameter = 'connectingElementDiameter';
export const height1Description = 'height1Description';
export const height1 = 'height1';
export const height2Description = 'height2Description';
export const height2 = 'height2';
export const height3Description = 'height3Description';
export const height3 = 'height3';
export const width1Description = 'width1Description';
export const width1 = 'width1';
export const width2Description = 'width2Description';
export const width2 = 'width2';
export const width3Description = 'width3Description';
export const width3 = 'width3';

/**
 * Tags used to get data from json response
 */
export const id = 'id';
export const name = 'name';
export const manufacturer = 'manufacturer';

// direct acess to item attr
export const manufacturerItemData = 'item.data.manufacturer';
export const category = 'item.data.category';

// attributeSets.item
export const attributeSetsItemData = 'attributeSets.item.data';
export const itemName = `${attributeSetsItemData}.${name}`;
export const itemManufacturerId = `${attributeSetsItemData}.${manufacturer}`;
export const itemCategory = `${attributeSetsItemData}.category`;

// attributeSets.catalogArticle
export const attributeSetsCatalogData = 'attributeSets.catalogArticle.data';
export const d1Description = `${attributeSetsCatalogData}.${diameter1Description}`;
export const d1 = `${attributeSetsCatalogData}.${diameter1}`;
export const d2Description = `${attributeSetsCatalogData}.${diameter2Description}`;
export const d2 = `${attributeSetsCatalogData}.${diameter2}`;
export const catalogType = `${attributeSetsCatalogData}.type`;
export const connectionType = `${attributeSetsCatalogData}.connectionType1`;
export const articleNumber = `${attributeSetsCatalogData}.manufacturerArtNo`;
export const valveAngle = `${attributeSetsCatalogData}.valveAngle`;
export const pressureStage = `${attributeSetsCatalogData}.pressureStage`;
export const maximumPressureDifference = `${attributeSetsCatalogData}.maximumPressureDifference`;
export const minimumMediumTemperature = `${attributeSetsCatalogData}.minimumMediumTemperature`;
export const maximumMediumTemperature = `${attributeSetsCatalogData}.maximumMediumTemperature`;
export const gtin = `${attributeSetsCatalogData}.gtin`;
export const etimArticleClass = `${attributeSetsCatalogData}.etimArticleClass`;
export const specification = `${attributeSetsCatalogData}.specification`;
export const controlType = `${attributeSetsCatalogData}.controlType`;
export const length1 = `${attributeSetsCatalogData}.length1`;
export const externalLength1 = `${attributeSetsCatalogData}.externalLength1`;
export const length2 = `${attributeSetsCatalogData}.length2`;
export const externalLength2 = `${attributeSetsCatalogData}.externalLength2`;
export const motorPower = `${attributeSetsCatalogData}.motorPower`;
export const nominalVolumeFlowRate = `${attributeSetsCatalogData}.nominalVolumeFlowRate`;
export const dischargeHead = `${attributeSetsCatalogData}.dischargeHead`;

// binaries
export const imageUrl = 'binaries.icon.url';
export const trimbimUrl = 'binaries.modelGeometryTrimBim.url';

// mepInformation
export const mepInformationCategory = 'mepInformation.data.category';