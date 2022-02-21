/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from "@hcworkspace/teklamep/shared/entity-details";

export class DetailProperties
{
    static readonly templateAttributesPath: string = 'contributors[provider=stabi].data.templateAttributes';
    
    static readonly manufacturer : DetailProperty = {
        labelName: 'manufacturer',
        objectPropertyName: 'product.manufacturerName',
    };
    static readonly productSeries : DetailProperty = {
        labelName: 'productSeries',
        objectPropertyName: DetailProperties.templateAttributesPath + '.productSeries',
    };
    static readonly lengthXWidthXHeight : DetailProperty = {
        labelName: 'lengthXWidthXHeight',
        objectPropertyName: 'lengthXWidthXHeight',
    };
    static readonly articleNumber : DetailProperty = {
        labelName: 'articleNumber',
        objectPropertyName: DetailProperties.templateAttributesPath + '.manufacturerArtNo',
    };
    static readonly coolingCapacity : DetailProperty = {
        labelName: 'coolingCapacity',
        objectPropertyName: DetailProperties.templateAttributesPath + '.coolingCapacity',
      };
    static readonly heatingCapacity : DetailProperty = {
        labelName: 'heatingCapacity',
        objectPropertyName: DetailProperties.templateAttributesPath + '.heatingCapacity',
    };
    static readonly category : DetailProperty = {
        labelName: 'category',
        objectPropertyName: 'product.componentGroup'
    };
    static readonly outletPattern : DetailProperty = {
        labelName: 'outletPattern',
        objectPropertyName: DetailProperties.templateAttributesPath + '.outletPattern',
    };
    static readonly gtin : DetailProperty = {
        labelName: 'gtin',
        objectPropertyName: DetailProperties.templateAttributesPath + '.gtin',
    };
    static readonly etim : DetailProperty = {
        labelName: 'etim',
        objectPropertyName: DetailProperties.templateAttributesPath + '.etimArticleNumber',
    };
    static readonly objectLength : DetailProperty = {
        labelName: 'length',
        objectPropertyName: DetailProperties.templateAttributesPath + '.length',
    };
    static readonly objectWidth : DetailProperty = {
        labelName: 'width',
        objectPropertyName: DetailProperties.templateAttributesPath + '.width',
    };
    static readonly objectHeight : DetailProperty = {
        labelName: 'width',
        objectPropertyName: DetailProperties.templateAttributesPath + '.height',
    };
    static readonly diameter : DetailProperty = {
        labelName: 'diameter',
        objectPropertyName: DetailProperties.templateAttributesPath + '.diameter1Description',
    };
    static readonly maximumCoolingPower : DetailProperty = {
        labelName: 'maximumCoolingPower',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumCoolingPower',
    };
    static readonly maximumHeatingPower : DetailProperty = {
        labelName: 'maximumHeatingPower',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumHeatingPower',
    };
    static readonly hydronicResistance : DetailProperty = {
        labelName: 'hydronicResistance',
        objectPropertyName: DetailProperties.templateAttributesPath + '.hydronicResistance',
    };
    static readonly maximumSoundLevel : DetailProperty = {
        labelName: 'maximumSoundLevel',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumSoundLevel',
    };
    static readonly maximumAirVolume : DetailProperty = {
        labelName: 'maximumAirVolume',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumAirVolume',
    };
    static readonly maximumMountingHeight : DetailProperty = {
        labelName: 'maximumMountingHeight',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumMountingHeight',
    };
    static readonly electricalPowerConsumption : DetailProperty = {
        labelName: 'electricalPowerConsumption',
        objectPropertyName: DetailProperties.templateAttributesPath + '.electricalPowerConsumption',
    };
    static readonly type : DetailProperty = {
        labelName: 'type',
        objectPropertyName: DetailProperties.templateAttributesPath + '.type',
    };
    static readonly tankDiameter : DetailProperty = {
        labelName: 'tankDiameter',
        objectPropertyName: DetailProperties.templateAttributesPath + '.tankDiameter',
    };
    static readonly volume : DetailProperty = {
        labelName: 'volume',
        objectPropertyName: DetailProperties.templateAttributesPath + '.volume',
    };
    static readonly maximumOperatingPressure : DetailProperty = {
        labelName: 'maximumOperatingPressure',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumOperatingPressure',
    };
    static readonly finalOperatingPressure : DetailProperty = {
        labelName: 'finalOperatingPressure',
        objectPropertyName: DetailProperties.templateAttributesPath + '.finalOperatingPressure',
    };
    static readonly finalPressure : DetailProperty = {
        labelName: 'finalPressure',
        objectPropertyName: DetailProperties.templateAttributesPath + '.finalPressure',
    };
    static readonly prePressure : DetailProperty = {
        labelName: 'prePressure',
        objectPropertyName: DetailProperties.templateAttributesPath + '.prePressure',
    };
    static readonly maxMediumTemperature : DetailProperty = {
        labelName: 'maxMediumTemperature',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maxMediumTemperature',
    };
    static readonly connectionVoltage : DetailProperty = {
        labelName: 'connectionVoltage',
        objectPropertyName: DetailProperties.templateAttributesPath + '.connectionVoltage',
    };
    static readonly coolingPowerAt20C712 : DetailProperty = {
        labelName: 'coolingPowerAt20C712',
        objectPropertyName: DetailProperties.templateAttributesPath + '.coolingPowerAt25C712PerceivedMedium',
    };
    static readonly heatingPowerAt20C7560 : DetailProperty = {
        labelName: 'heatingPowerAt20C7560',
        objectPropertyName: DetailProperties.templateAttributesPath + '.heatingPowerAt20C7560Medium',
    };
    static readonly heatingPowerAt20C9070 : DetailProperty = {
        labelName: 'heatingPowerAt20C9070',
        objectPropertyName: DetailProperties.templateAttributesPath + '.heatingPowerAt20C9070Medium',
    };
    static readonly soundPressureLevelMedium : DetailProperty = {
        labelName: 'soundPressureLevelMedium',
        objectPropertyName: DetailProperties.templateAttributesPath + '.soundPressureLevelMedium',
    };
    static readonly suitableForCooling : DetailProperty = {
        labelName: 'suitableForCooling',
        objectPropertyName: DetailProperties.templateAttributesPath + '.suitableForCooling',
    };
    static readonly suitableForHeating : DetailProperty = {
        labelName: 'suitableForHeating',
        objectPropertyName: DetailProperties.templateAttributesPath + '.suitableForHeating',
    };
    static readonly perceivedMedium : DetailProperty = {
        labelName: 'perceivedMedium',
        objectPropertyName: DetailProperties.templateAttributesPath + '.perceivedMedium',
    };
    static readonly airVolumeHigh : DetailProperty = {
        labelName: 'airVolumeHigh',
        objectPropertyName: DetailProperties.templateAttributesPath + '.airVolumeHigh',
    };
    static readonly airVolumeLow : DetailProperty = {
        labelName: 'airVolumeLow',
        objectPropertyName: DetailProperties.templateAttributesPath + '.airVolumeLow',
    };
    static readonly airVolumeMedium : DetailProperty = {
        labelName: 'airVolumeMedium',
        objectPropertyName: DetailProperties.templateAttributesPath + '.airVolumeMedium',
    };
    static readonly numberOfPlates : DetailProperty = {
        labelName: 'numberOfPlates',
        objectPropertyName: DetailProperties.templateAttributesPath + '.numberOfPlates',
    };
    static readonly pressureStage : DetailProperty = {
        labelName: 'pressureStage',
        objectPropertyName: DetailProperties.templateAttributesPath + '.pressureStage',
    };
    static readonly mdpAt : DetailProperty = {
        labelName: 'mdpAt',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumPressureDifference',
    };
    static readonly maximumSupplyTemperature : DetailProperty = {
        labelName: 'maximumSupplyTemperature',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumSupplyTemperature',
    };
    static readonly lengthXHeight : DetailProperty = {
        labelName: 'lengthXHeight',
        objectPropertyName: 'lengthXHeight',
    };
    static readonly numberOfOutlets : DetailProperty = {
        labelName: 'numberOfOutlets',
        objectPropertyName: DetailProperties.templateAttributesPath + '.numberOfOutlets',
    };
    static readonly mainDiameter : DetailProperty = {
        labelName: 'mainDiameter',
        objectPropertyName: DetailProperties.templateAttributesPath + '.diameter1Description',
    };
    static readonly outletDiameter : DetailProperty = {
        labelName: 'outletDiameter',
        objectPropertyName: DetailProperties.templateAttributesPath + '.diameter2Description',
    };
    static readonly specification : DetailProperty = {
        labelName: 'specification',
        objectPropertyName: DetailProperties.templateAttributesPath + '.specification',
    };
    static readonly dischargeHead : DetailProperty = {
        labelName: 'dischargeHead',
        objectPropertyName: DetailProperties.templateAttributesPath + '.dischargeHead',
    };
    static readonly incomingDiameter : DetailProperty = {
        labelName: 'incomingDiameterES',
        objectPropertyName: DetailProperties.templateAttributesPath + '.diameter1Description',
    };
    static readonly outgoingDiameter : DetailProperty = {
        labelName: 'outgoingDiameterES',
        objectPropertyName: DetailProperties.templateAttributesPath + '.diameter2Description',
    };
    static readonly portToPort : DetailProperty = {
        labelName: 'portToPort',
        objectPropertyName: 'portToPortLength',
    };
    static readonly connectionType : DetailProperty = {
        labelName: 'connectionType',
        objectPropertyName: DetailProperties.templateAttributesPath + '.connectionType1',
    };
    static readonly nominalVolumeFlowRate : DetailProperty = {
        labelName: 'nominalVolumeFlowRate',
        objectPropertyName: DetailProperties.templateAttributesPath + '.nominalVolumeFlowRate',
    };
    static readonly dischargeHeadAtNominalFlowRate : DetailProperty = {
        labelName: 'dischargeHeadAtNominalFlowRate',
        objectPropertyName: DetailProperties.templateAttributesPath + '.dischargeHeadAtNominalFlowRate',
    };
    static readonly temperatureRange : DetailProperty = {
        labelName: 'temperatureRange',
        objectPropertyName: 'temperatureRange',
    };
    static readonly motorPower : DetailProperty = {
        labelName: 'motorPower',
        objectPropertyName: DetailProperties.templateAttributesPath + '.motorPower',
    };
    static readonly perforationType : DetailProperty = {
        labelName: 'perforationType',
        objectPropertyName: DetailProperties.templateAttributesPath + '.perforationType',
    };
    static readonly insulationType : DetailProperty = {
        labelName: 'insulationType',
        objectPropertyName: DetailProperties.templateAttributesPath + '.insulationType',
    };
    static readonly installationType : DetailProperty = {
        labelName: 'installationType',
        objectPropertyName: DetailProperties.templateAttributesPath + '.installationType',
    };
    static readonly numberOfLoops : DetailProperty = {
        labelName: 'numberOfLoops',
        objectPropertyName: DetailProperties.templateAttributesPath + '.numberOfLoops',
    };
    static readonly coolingPower : DetailProperty = {
        labelName: 'coolingPower',
        objectPropertyName: DetailProperties.templateAttributesPath + '.coolingPower',
    };
    static readonly heatingPower : DetailProperty = {
        labelName: 'heatingPower',
        objectPropertyName: DetailProperties.templateAttributesPath + '.heatingPower',
    };
    static readonly pressureClass : DetailProperty = {
        labelName: 'pressureClass',
        objectPropertyName: DetailProperties.templateAttributesPath + '.pressureClass',
    };
    static readonly nExponent : DetailProperty = {
        labelName: 'nExponent',
        objectPropertyName: DetailProperties.templateAttributesPath + '.nExponent',
    };
    static readonly waterContent : DetailProperty = {
        labelName: 'waterContent',
        objectPropertyName: DetailProperties.templateAttributesPath + '.waterContent',
    };
    static readonly subcategory : DetailProperty = {
        labelName: 'subcategory',
        objectPropertyName: DetailProperties.templateAttributesPath + '.subcategory',
    };
    static readonly power : DetailProperty = {
        labelName: 'power',
        objectPropertyName: DetailProperties.templateAttributesPath + '.power',
    };
    static readonly heatingPowerAt20C : DetailProperty = {
        labelName: 'heatingPowerAt20C',
        objectPropertyName: DetailProperties.templateAttributesPath + '.heatingPowerAt20C7565',
    };
    static readonly maximumMediumTemperature : DetailProperty = {
        labelName: 'maximumMediumTemperature',
        objectPropertyName: DetailProperties.templateAttributesPath + '.maximumMediumTemperature',
    };
    static readonly controlType : DetailProperty = {
        labelName: 'controlType',
        objectPropertyName: DetailProperties.templateAttributesPath + '.controlType',
    };
}