/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class PropertyConstants {
  //---------View filters / Product classification filters--------
  static ComponentGroup = 'componentGroup';
  static ManufacturerName = 'manufacturerName';
  static ProductClass = 'productClass';
  static ProductLine = 'productLine';
  static ProductName = 'productName';
  static ProductType = 'productType';
  static ContinentCode = 'continentCode';
  static TradeDisciplines = 'tradeDisciplines';

  //----------Component filters------------------
  //component
  static Name = 'name';

  //references
  static Ean = 'Ean';
  static Gtin = 'Gtin';
  static CatalogNumber = 'CatalogNumber';
  static UpcCode = 'UpcCode';

  //attributes
  static Material = 'Material';
  static Units = 'Units';

  //catalog attributes
  static diameter1Description = 'diameter1Description';
  static diameter1 = 'diameter1';
  static diameter1Nominal = 'diameter1Nominal';
  static diameter2Description = 'diameter2Description';
  static diameter2 = 'diameter2';
  static diameter3Description = 'diameter3Description';
  static diameter3 = 'diameter3';
  static diameter4Description = 'diameter4Description';
  static diameter4 = 'diameter4';
  static height1Description = 'height1Description';
  static height1 = 'height1';
  static height2Description = 'height2Description';
  static height2 = 'height2';
  static height3Description = 'height3Description';
  static height3 = 'height3';
  static width1Description = 'width1Description';
  static width1 = 'width1';
  static width2Description = 'width2Description';
  static width2 = 'width2';
  static width3Description = 'width3Description';
  static width3 = 'width3';
  static length1 = 'length1';
  static length2 = 'length2';
  static externalLength1 = 'externalLength1';
  static externalLength2 = 'externalLength2';
  static productSeries = 'productSeries';
  static minimumMediumTemperature = 'minimumMediumTemperature';
  static maximumMediumTemperature = 'maximumMediumTemperature';
  static connectionType1 = 'connectionType1';
  static maximumPressureDifference = 'maximumPressureDifference';
  static controlType = 'controlType';
  static portToPortLength = 'portToPortLength';
  static temperatureRange = 'temperatureRange';
  static pressureStage = 'pressureStage';

  //stabi filters
  private static baseStabiExtension = 'stabi.';
  static stabiFilterDiameter1Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter1Description}`;
  static stabiFilterDiameter2Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter2Description}`;
  static stabiFilterDiameter3Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter3Description}`;
  static stabiFilterDiameter4Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter4Description}`;
  static stabiFilterProductSeries = `${PropertyConstants.baseStabiExtension}${PropertyConstants.productSeries}`;
}

export class ComponentPropertyPathConstants {
  //---------Product properties--------
  private static baseProductPath = 'product.';
  static ComponentGroupPath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ComponentGroup}`;
  static ManufacturerNamePath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ManufacturerName}`;
  static ProductClassPath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ProductClass}`;
  static ProductLinePath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ProductLine}`;
  static ProductNamePath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ProductName}`;
  static ProductTypePath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ProductType}`;
  static ContinentCodePath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ContinentCode}`;
  static TradeDisciplinesPath = `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.TradeDisciplines}`;

  //---------Catalog properties--------
  private static baseCatalogPath = 'data.templateAttributes.';
  static diameter1DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1Description}`;
  static diameter1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1}`;
  static diameter1NominalPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1Nominal}`;
  static diameter2DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter2Description}`;
  static diameter2Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter2}`;
  static diameter3DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter3Description}`;
  static diameter3Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter3}`;
  static diameter4DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter4Description}`;
  static diameter4Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter4}`;
  static height1DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height1Description}`;
  static height1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height1}`;
  static height2DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height2Description}`;
  static height2Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height2}`;
  static height3DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height3Description}`;
  static height3Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height3}`;
  static width1DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width1Description}`;
  static width1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width1}`;
  static width2DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width2Description}`;
  static width2Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width2}`;
  static width3DescriptionPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width3Description}`;
  static width3Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width3}`;
  static length1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.length1}`;
  static length2Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.length2}`;
  static externalLength1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.externalLength1}`;
  static externalLength2Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.externalLength2}`;
  static minimumMediumTemperaturePath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.minimumMediumTemperature}`;
  static maximumMediumTemperaturePath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumMediumTemperature}`;
  static connectionType1Path = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.connectionType1}`;
  static maximumPressureDifferencePath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumPressureDifference}`;
  static controlTypePath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.controlType}`;
  static productSeriesPath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.productSeries}`;
  static pressureStagePath = `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.pressureStage}`;
}
