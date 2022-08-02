/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';

export class DetailProperties {
  static readonly templateAttributesPath: string = 'contributors[provider=stabi].data.templateAttributes.';

  static readonly manufacturer: DetailProperty = {
    labelName: 'manufacturer',
    objectPropertyName: 'product.' + PropertyConstants.ManufacturerName,
  };
  static readonly productSeries: DetailProperty = {
    labelName: 'productSeries',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.productSeries,
  };
  static readonly lengthXWidthXHeight: DetailProperty = {
    labelName: 'lengthXWidthXHeight',
    objectPropertyName: PropertyConstants.lengthWidthHeight,
  };
  static readonly articleNumber: DetailProperty = {
    labelName: 'articleNumber',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.manufacturerArtNo,
  };
  static readonly coolingCapacity: DetailProperty = {
    labelName: 'coolingCapacity',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.coolingCapacity,
  };
  static readonly heatingCapacity: DetailProperty = {
    labelName: 'heatingCapacity',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingCapacity,
  };
  static readonly category: DetailProperty = {
    labelName: 'category',
    objectPropertyName: 'product.' + PropertyConstants.ComponentGroup,
  };
  static readonly outletPattern: DetailProperty = {
    labelName: 'outletPattern',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.outletPattern,
  };
  static readonly gtin: DetailProperty = {
    labelName: 'gtin',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.Gtin,
  };
  static readonly etim: DetailProperty = {
    labelName: 'etim',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.etimArticleClass,
  };
  static readonly objectLength: DetailProperty = {
    labelName: 'length',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.productLength,
  };
  static readonly objectWidth: DetailProperty = {
    labelName: 'width',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.productWidth,
  };
  static readonly objectHeight: DetailProperty = {
    labelName: 'height',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.productHeight,
  };
  static readonly diameter: DetailProperty = {
    labelName: 'diameter',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.diameter1Description,
  };
  static readonly maximumCoolingPower: DetailProperty = {
    labelName: 'maximumCoolingPower',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumCoolingPower,
  };
  static readonly maximumHeatingPower: DetailProperty = {
    labelName: 'maximumHeatingPower',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumHeatingPower,
  };
  static readonly hydronicResistance: DetailProperty = {
    labelName: 'hydronicResistance',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.hydronicResistance,
  };
  static readonly maximumSoundLevel: DetailProperty = {
    labelName: 'maximumSoundLevel',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumSoundLevel,
  };
  static readonly maximumAirVolume: DetailProperty = {
    labelName: 'maximumAirVolume',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumAirVolume,
  };
  static readonly maximumMountingHeight: DetailProperty = {
    labelName: 'maximumMountingHeight',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumMountingHeight,
  };
  static readonly electricalPowerConsumption: DetailProperty = {
    labelName: 'electricalPowerConsumption',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.electricalPowerConsumption,
  };
  static readonly type: DetailProperty = {
    labelName: 'type',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.type,
  };
  static readonly tankDiameter: DetailProperty = {
    labelName: 'tankDiameter',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.tankDiameter,
  };
  static readonly volume: DetailProperty = {
    labelName: 'volume',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.volume,
  };
  static readonly maximumOperatingPressure: DetailProperty = {
    labelName: 'maximumOperatingPressure',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maxOperatingPressure,
  };
  static readonly finalOperatingPressure: DetailProperty = {
    labelName: 'finalOperatingPressure',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.finalOperatingPressure,
  };
  static readonly finalPressure: DetailProperty = {
    labelName: 'finalPressure',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.finalPressure,
  };
  static readonly prePressure: DetailProperty = {
    labelName: 'prePressure',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.prePressure,
  };
  static readonly maxMediumTemperature: DetailProperty = {
    labelName: 'maxMediumTemperature',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maxMediumTemperature,
  };
  static readonly connectionVoltage: DetailProperty = {
    labelName: 'connectionVoltage',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.connectionVoltage,
  };
  static readonly coolingPowerAt25C712: DetailProperty = {
    labelName: 'coolingPowerAt25C712',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.coolingPower,
  };
  static readonly heatingPowerAt20C7560: DetailProperty = {
    labelName: 'heatingPowerAt20C7560',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingPowerAt207560,
  };
  static readonly heatingPowerAt20C7565: DetailProperty = {
    labelName: 'heatingPowerAt20C7565',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingPowerAt20,
  };
  static readonly heatingPowerAt20C9070: DetailProperty = {
    labelName: 'heatingPowerAt20C9070',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingPowerAt209070,
  };
  static readonly soundPressureLevelMedium: DetailProperty = {
    labelName: 'soundPressureLevelMedium',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.soundPressureLevelMedium,
  };
  static readonly suitableForCooling: DetailProperty = {
    labelName: 'suitableForCooling',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.suitableForCooling,
  };
  static readonly suitableForHeating: DetailProperty = {
    labelName: 'suitableForHeating',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.suitableForHeating,
  };
  static readonly perceivedMedium: DetailProperty = {
    labelName: 'perceivedMedium',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.perceivedMedium,
  };
  static readonly airVolumeHigh: DetailProperty = {
    labelName: 'airVolumeHigh',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.airVolumeHigh,
  };
  static readonly airVolumeLow: DetailProperty = {
    labelName: 'airVolumeLow',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.airVolumeLow,
  };
  static readonly airVolumeMedium: DetailProperty = {
    labelName: 'airVolumeMedium',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.airVolumeMedium,
  };
  static readonly numberOfPlates: DetailProperty = {
    labelName: 'numberOfPlates',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.numberOfPlates,
  };
  static readonly pressureStage: DetailProperty = {
    labelName: 'pressureStage',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.pressureStage,
  };
  static readonly mdpAt: DetailProperty = {
    labelName: 'mdpAt',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumPressureDifference,
  };
  static readonly mdpAt20C: DetailProperty = {
    labelName: 'mdpAt',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumDifferentialPressureAt20C,
  };
  static readonly maximumSupplyTemperature: DetailProperty = {
    labelName: 'maximumSupplyTemperature',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumSupplyTemperature,
  };
  static readonly lengthXHeight: DetailProperty = {
    labelName: 'lengthXHeight',
    objectPropertyName: PropertyConstants.lengthAndHeight,
  };
  static readonly numberOfOutlets: DetailProperty = {
    labelName: 'numberOfOutlets',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.numberOfOutlets,
  };
  static readonly mainDiameter: DetailProperty = {
    labelName: 'mainDiameter',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.diameter1Description,
  };
  static readonly outletDiameter: DetailProperty = {
    labelName: 'outletDiameter',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.diameter2Description,
  };
  static readonly specification: DetailProperty = {
    labelName: 'specification',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.specification,
  };
  static readonly dischargeHead: DetailProperty = {
    labelName: 'dischargeHead',
    objectPropertyName: PropertyConstants.dischargeHead,
  };
  static readonly incomingDiameter: DetailProperty = {
    labelName: 'incomingDiameterES',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.diameter1Description,
  };
  static readonly outgoingDiameter: DetailProperty = {
    labelName: 'outgoingDiameterES',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.diameter2Description,
  };
  static readonly portToPort: DetailProperty = {
    labelName: 'portToPort',
    objectPropertyName: PropertyConstants.portToPortLength,
  };
  static readonly connectionType: DetailProperty = {
    labelName: 'connectionType',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.connectionType1,
  };
  static readonly nominalVolumeFlowRate: DetailProperty = {
    labelName: 'nominalVolumeFlowRate',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.nominalVolumeFlowRate,
  };
  static readonly dischargeHeadAtNominalFlowRate: DetailProperty = {
    labelName: 'dischargeHeadAtNominalFlowRate',
    objectPropertyName: PropertyConstants.dischargeHead,
  };
  static readonly temperatureRange: DetailProperty = {
    labelName: 'temperatureRange',
    objectPropertyName: PropertyConstants.temperatureRange,
  };
  static readonly motorPower: DetailProperty = {
    labelName: 'motorPower',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.motorPower,
  };
  static readonly perforationType: DetailProperty = {
    labelName: 'perforationType',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.perforationType,
  };
  static readonly insulationType: DetailProperty = {
    labelName: 'insulationType',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.insulationType,
  };
  static readonly installationType: DetailProperty = {
    labelName: 'installationType',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.installationType,
  };
  static readonly numberOfLoops: DetailProperty = {
    labelName: 'numberOfLoops',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.numberOfLoops,
  };
  static readonly coolingPower: DetailProperty = {
    labelName: 'coolingPower',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.coolingPower,
  };
  static readonly heatingPower: DetailProperty = {
    labelName: 'heatingPower',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingPower,
  };
  static readonly pressureClass: DetailProperty = {
    labelName: 'pressureClass',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.pressureClass,
  };
  static readonly nExponent: DetailProperty = {
    labelName: 'nExponent',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.nExponent,
  };
  static readonly waterContent: DetailProperty = {
    labelName: 'waterContent',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.waterContent,
  };
  static readonly subcategory: DetailProperty = {
    labelName: 'subcategory',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.subcategory,
  };
  static readonly power: DetailProperty = {
    labelName: 'power',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.power,
  };
  static readonly heatingPowerAt20C: DetailProperty = {
    labelName: 'heatingPowerAt20C',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.heatingPowerAt20,
  };
  static readonly maximumMediumTemperature: DetailProperty = {
    labelName: 'maximumMediumTemperature',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.maximumMediumTemperature,
  };
  static readonly controlType: DetailProperty = {
    labelName: 'controlType',
    objectPropertyName: DetailProperties.templateAttributesPath + PropertyConstants.controlType,
  };
  static readonly connectorDiameter: DetailProperty = {
    labelName: 'connectorDiameter',
    objectPropertyName: DetailProperties.templateAttributesPath + '.diameter1Description',
  };
}
