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
  static Shape = 'shape';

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
  static tankDiameter = 'diameter';
  static connectorDiameter = 'diameter1Description';
  static dischargeHead = 'dischargeHead';
  static dischargeHeadAtNominalFlowRate = 'dischargeHeadAtNominalFlowRate';
  static productHeight = 'height';
  static height1Description = 'height1Description';
  static height1 = 'height1';
  static height2Description = 'height2Description';
  static height2 = 'height2';
  static height3Description = 'height3Description';
  static height3 = 'height3';
  static productWidth = 'width';
  static width1Description = 'width1Description';
  static width1 = 'width1';
  static width2Description = 'width2Description';
  static width2 = 'width2';
  static width3Description = 'width3Description';
  static width3 = 'width3';
  static productLength = 'length';
  static length1 = 'length1';
  static length2 = 'length2';
  static externalLength1 = 'externalLength1';
  static externalLength2 = 'externalLength2';
  static productSeries = 'productSeries';
  static minimumMediumTemperature = 'minimumMediumTemperature';
  static maximumMediumTemperature = 'maximumMediumTemperature';
  static connectionType1 = 'connectionType1';
  static maximumPressureDifference = 'maximumPressureDifference';
  static maximumDifferentialPressureAt20C = 'maximumDifferentialPressureAt20C';
  static controlType = 'controlType';
  static portToPortLength = 'portToPortLength';
  static temperatureRange = 'temperatureRange';
  static pressureStage = 'pressureStage';
  static lengthAndHeight = 'lengthXHeight';
  static lengthWidthHeight = 'lengthXWidthXHeight';
  static subcategory = 'subcategory';
  static type = 'type';
  static heatingPowerAt20 = 'heatingPowerAt20C7565';
  static heatingCapacity = 'heatingCapacity';
  static coolingCapacity = 'coolingCapacity';
  static coolingPower = 'coolingPowerAt25C712PerceivedMedium';
  static maximumCoolingPower = 'maximumCoolingPower';
  static heatingPowerAt207560 = 'heatingPowerAt20C7560Medium';
  static heatingPowerAt209070 = 'heatingPowerAt20C9070Medium';
  static volume = 'volume';
  static numberOfOutlets = 'numberOfOutlets';
  static mainDiameter = 'diameter1Description';
  static outletDiameter = 'diameter2Description';
  static power = 'power';
  static manufacturerArtNo = 'manufacturerArtNo';
  static outletPattern = 'outletPattern';
  static etimArticleClass = 'etimArticleClass';
  static maximumHeatingPower = 'maximumHeatingPower';
  static hydronicResistance = 'hydronicResistance';
  static maximumSoundLevel = 'maximumSoundLevel';
  static maximumAirVolume = 'maximumAirVolume';
  static maximumMountingHeight = 'maximumMountingHeight';
  static electricalPowerConsumption = 'electricalPowerConsumption';
  static maxOperatingPressure = 'maxOperatingPressure';
  static finalOperatingPressure = 'finalOperatingPressure';
  static finalPressure = 'finalPressure';
  static prePressure = 'prePressure';
  static maxMediumTemperature = 'maxMediumTemperature';
  static connectionVoltage = 'connectionVoltage';
  static soundPressureLevelMedium = 'soundPressureLevelMedium';
  static suitableForCooling = 'suitableForCooling';
  static suitableForHeating = 'suitableForHeating';
  static perceivedMedium = 'perceivedMedium';
  static airVolumeHigh = 'airVolumeHigh';
  static airVolumeMedium = 'airVolumeMedium';
  static airVolumeLow = 'airVolumeLow';
  static numberOfPlates = 'numberOfPlates';
  static maximumSupplyTemperature = 'maximumSupplyTemperature';
  static specification = 'specification';
  static nominalVolumeFlowRate = 'nominalVolumeFlowRate';
  static motorPower = 'motorPower';
  static perforationType = 'perforationType';
  static insulationType = 'insulationType';
  static installationType = 'installationType';
  static numberOfLoops = 'numberOfLoops';
  static heatingPower = 'heatingPower';
  static pressureClass = 'pressureClass';
  static nExponent = 'nExponent';
  static waterContent = 'waterContent';

  //stabi filters
  private static baseStabiExtension = 'stabi.';
  static stabiFilterDiameter1Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter1Description}`;
  static stabiFilterDiameter2Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter2Description}`;
  static stabiFilterDiameter3Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter3Description}`;
  static stabiFilterDiameter4Description = `${PropertyConstants.baseStabiExtension}${PropertyConstants.diameter4Description}`;
  static stabiFilterProductSeries = `${PropertyConstants.baseStabiExtension}${PropertyConstants.productSeries}`;
  static stabiFilterPressureStage = `${PropertyConstants.baseStabiExtension}${PropertyConstants.pressureStage}`;
  static stabiFilterDischargeHead = `${PropertyConstants.baseStabiExtension}${PropertyConstants.dischargeHead}`;
  static stabiFilterDischargeHeadAtNominalFlowRate = `${PropertyConstants.baseStabiExtension}${PropertyConstants.dischargeHeadAtNominalFlowRate}`;
  static stabiFilterControlType = `${PropertyConstants.baseStabiExtension}${PropertyConstants.controlType}`;
  static stabiFilterSubcategory = `${PropertyConstants.baseStabiExtension}${PropertyConstants.subcategory}`;
  static stabiFilterType = `${PropertyConstants.baseStabiExtension}${PropertyConstants.type}`;
  static stabiFilterLength = `${PropertyConstants.baseStabiExtension}${PropertyConstants.length}`;
  static stabiFilterHeight = `${PropertyConstants.baseStabiExtension}${PropertyConstants.productHeight}`;
  static stabiFilterWidth = `${PropertyConstants.baseStabiExtension}${PropertyConstants.productWidth}`;
  static stabiFilterHeatingPowerAt20 = `${PropertyConstants.baseStabiExtension}${PropertyConstants.heatingPowerAt20}`;
  static stabiFilterHeatingCapacity = `${PropertyConstants.baseStabiExtension}${PropertyConstants.heatingCapacity}`;
  static stabiFilterCoolingCapacity = `${PropertyConstants.baseStabiExtension}${PropertyConstants.coolingCapacity}`;
  static stabiFilterCoolingPower = `${PropertyConstants.baseStabiExtension}${PropertyConstants.coolingPower}`;
  static stabiFilterMaximumCoolingPower = `${PropertyConstants.baseStabiExtension}${PropertyConstants.maximumCoolingPower}`;
  static stabiFilterHeatingPowerAt207560 = `${PropertyConstants.baseStabiExtension}${PropertyConstants.heatingPowerAt207560}`;
  static stabiFilterHeatingPowerAt209070 = `${PropertyConstants.baseStabiExtension}${PropertyConstants.heatingPowerAt209070}`;
  static stabiFilterVolume = `${PropertyConstants.baseStabiExtension}${PropertyConstants.volume}`;
  static stabiFilterNrOfOutlets = `${PropertyConstants.baseStabiExtension}${PropertyConstants.numberOfOutlets}`;
  static stabiFilterMainDiameter = `${PropertyConstants.baseStabiExtension}${PropertyConstants.mainDiameter}`;
  static stabiFilterOutletDiameter = `${PropertyConstants.baseStabiExtension}${PropertyConstants.outletDiameter}`;
  static stabiFilterPower = `${PropertyConstants.baseStabiExtension}${PropertyConstants.power}`;
  static stabiFilterConnectorDiameter = `${PropertyConstants.baseStabiExtension}${PropertyConstants.connectorDiameter}`;
  static stabiFilterTankDiameter = `${PropertyConstants.baseStabiExtension}${PropertyConstants.tankDiameter}`;
}

export class ComponentPropertyPathConstants {
  //---------Product properties--------
  private static baseProductPath = 'product.';
  static ComponentGroupPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ComponentGroup}`,
    contributorName: null,
  };
  static ManufacturerNamePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ManufacturerName}`,
    contributorName: null,
  };
  static ProductClassPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}class`,
    contributorName: null,
  };
  static ProductLinePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}line`,
    contributorName: null,
  };
  static ProductNamePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}name`,
    contributorName: null,
  };
  static ProductTypePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}type`,
    contributorName: null,
  };
  static ContinentCodePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.ContinentCode}`,
    contributorName: null,
  };
  static TradeDisciplinesPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseProductPath}${PropertyConstants.TradeDisciplines}`,
    contributorName: null,
  };

  //---------Stabi Catalog properties--------
  private static baseCatalogPath = 'data.templateAttributes.';
  private static stabiContributor = 'stabi';
  static diameter1DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter1NominalPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter1Nominal}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter2DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter2Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter2Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter2}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter3DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter3Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter3Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter3}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter4DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter4Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static diameter4Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.diameter4}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static dischargeHeadPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.dischargeHead}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static dischargeHeadAtNominalFlowRatePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.dischargeHeadAtNominalFlowRate}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static productHeightPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.productHeight}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height1DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height1Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height2DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height2Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height2Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height2}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height3DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height3Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static height3Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.height3}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static productWidthPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.productWidth}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width1DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width1Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width2DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width2Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width2Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width2}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width3DescriptionPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width3Description}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static width3Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.width3}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static productLengthPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.productLength}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static length1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.length1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static length2Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.length2}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static externalLength1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.externalLength1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static externalLength2Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.externalLength2}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static minimumMediumTemperaturePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.minimumMediumTemperature}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static maximumMediumTemperaturePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumMediumTemperature}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static connectionType1Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.connectionType1}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static maximumPressureDifferencePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumPressureDifference}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static maximumDifferentialPressureAt20CPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumDifferentialPressureAt20C}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static controlTypePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.controlType}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static productSeriesPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.productSeries}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static pressureStagePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.pressureStage}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static subcategoryPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.subcategory}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static typePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.type}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static heatingPowerAt20Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.heatingPowerAt20}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static heatingCapacityPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.heatingCapacity}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static coolingCapacityPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.coolingCapacity}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static coolingPowerPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.coolingPower}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static maximumCoolingPowerPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.maximumCoolingPower}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static heatingPoweraAt207560Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.heatingPowerAt207560}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static heatingPoweraAt209070Path: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.heatingPowerAt209070}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static volumePath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.volume}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static nrOfOutletsPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.numberOfOutlets}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static mainDiameterPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.mainDiameter}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static outletDiameterPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.outletDiameter}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static powerPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.power}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static tankDiameterPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.tankDiameter}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
  static conectorDiameterPath: PropertyPath = {
    path: `${ComponentPropertyPathConstants.baseCatalogPath}${PropertyConstants.connectorDiameter}`,
    contributorName: ComponentPropertyPathConstants.stabiContributor,
  };
}

export interface PropertyPath {
  path: string;
  contributorName: string;
}
