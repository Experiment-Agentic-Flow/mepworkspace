/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from "@hcworkspace/teklamep/shared/entity-details";

export class DetailProperties
{
    static readonly manufacturer : DetailProperty = {
        labelName: 'manufacturer',
        objectPropertyName: 'product.manufacturerName',
    };
    static readonly productSeries : DetailProperty = {
        labelName: 'productSeries',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
    };
    static readonly lengthXWidthXHeight : DetailProperty = {
        labelName: 'lengthXWidthXHeight',
        objectPropertyName: 'lengthXWidthXHeight',
    };
    static readonly articleNumber : DetailProperty = {
        labelName: 'articleNumber',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
    };
    static readonly coolingCapacity : DetailProperty = {
        labelName: 'coolingCapacity',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingCapacity',
      };
    static readonly heatingCapacity : DetailProperty = {
        labelName: 'heatingCapacity',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingCapacity',
    };
    static readonly category : DetailProperty = {
        labelName: 'category',
        objectPropertyName: 'product.componentGroup'
    };
    static readonly outletPattern : DetailProperty = {
        labelName: 'outletPattern',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.outletPattern',
    };
    static readonly gtin : DetailProperty = {
        labelName: 'gtin',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.gtin',
    };
    static readonly etim : DetailProperty = {
        labelName: 'etim',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etimArticleNumber',
    };
    static readonly objectLength : DetailProperty = {
        labelName: 'length',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.length',
    };
    static readonly objectWidth : DetailProperty = {
        labelName: 'width',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.width',
    };
    static readonly objectHeight : DetailProperty = {
        labelName: 'width',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
    };
    static readonly diameter : DetailProperty = {
        labelName: 'diameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
    };
    static readonly maximumCoolingPower : DetailProperty = {
        labelName: 'maximumCoolingPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumCoolingPower',
    };
    static readonly maximumHeatingPower : DetailProperty = {
        labelName: 'maximumHeatingPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumHeatingPower',
    };
    static readonly hydronicResistance : DetailProperty = {
        labelName: 'hydronicResistance',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.hydronicResistance',
    };
    static readonly maximumSoundLevel : DetailProperty = {
        labelName: 'maximumSoundLevel',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumSoundLevel',
    };
    static readonly maximumAirVolume : DetailProperty = {
        labelName: 'maximumAirVolume',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumAirVolume',
    };
    static readonly maximumMountingHeight : DetailProperty = {
        labelName: 'maximumMountingHeight',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumMountingHeight',
    };
    static readonly electricalPowerConsumption : DetailProperty = {
        labelName: 'electricalPowerConsumption',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.electricalPowerConsumption',
    };
    static readonly type : DetailProperty = {
        labelName: 'type',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
    };
    static readonly tankDiameter : DetailProperty = {
        labelName: 'tankDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.tankDiameter',
    };
    static readonly volume : DetailProperty = {
        labelName: 'volume',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.volume',
    };
    static readonly maximumOperatingPressure : DetailProperty = {
        labelName: 'maximumOperatingPressure',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumOperatingPressure',
    };
    static readonly finalOperatingPressure : DetailProperty = {
        labelName: 'finalOperatingPressure',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.finalOperatingPressure',
    };
    static readonly finalPressure : DetailProperty = {
        labelName: 'finalPressure',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.finalPressure',
    };
    static readonly prePressure : DetailProperty = {
        labelName: 'prePressure',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.prePressure',
    };
    static readonly maxMediumTemperature : DetailProperty = {
        labelName: 'maxMediumTemperature',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maxMediumTemperature',
    };
    static readonly connectionVoltage : DetailProperty = {
        labelName: 'connectionVoltage',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionVoltage',
    };
    static readonly coolingPowerAt20C712 : DetailProperty = {
        labelName: 'coolingPowerAt20C712',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingPowerAt25C712PerceivedMedium',
    };
    static readonly heatingPowerAt20C7560 : DetailProperty = {
        labelName: 'heatingPowerAt20C7560',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C7560Medium',
    };
    static readonly heatingPowerAt20C9070 : DetailProperty = {
        labelName: 'heatingPowerAt20C9070',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C9070Medium',
    };
    static readonly soundPressureLevelMedium : DetailProperty = {
        labelName: 'soundPressureLevelMedium',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.soundPressureLevelMedium',
    };
    static readonly suitableForCooling : DetailProperty = {
        labelName: 'suitableForCooling',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.suitableForCooling',
    };
    static readonly suitableForHeating : DetailProperty = {
        labelName: 'suitableForHeating',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.suitableForHeating',
    };
    static readonly perceivedMedium : DetailProperty = {
        labelName: 'perceivedMedium',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.perceivedMedium',
    };
    static readonly airVolumeHigh : DetailProperty = {
        labelName: 'airVolumeHigh',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeHigh',
    };
    static readonly airVolumeLow : DetailProperty = {
        labelName: 'airVolumeLow',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeLow',
    };
    static readonly airVolumeMedium : DetailProperty = {
        labelName: 'airVolumeMedium',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeMedium',
    };
    static readonly numberOfPlates : DetailProperty = {
        labelName: 'numberOfPlates',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfPlates',
    };
    static readonly pressureStage : DetailProperty = {
        labelName: 'pressureStage',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
    };
    static readonly mdpAt : DetailProperty = {
        labelName: 'mdpAt',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
    };
    static readonly maximumSupplyTemperature : DetailProperty = {
        labelName: 'maximumSupplyTemperature',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumSupplyTemperature',
    };
    static readonly lengthXHeight : DetailProperty = {
        labelName: 'lengthXHeight',
        objectPropertyName: 'lengthXHeight',
    };
    static readonly numberOfOutlets : DetailProperty = {
        labelName: 'numberOfOutlets',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfOutlets',
    };
    static readonly mainDiameter : DetailProperty = {
        labelName: 'mainDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
    };
    static readonly outletDiameter : DetailProperty = {
        labelName: 'outletDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
    };
    static readonly specification : DetailProperty = {
        labelName: 'specification',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
    };
    static readonly dischargeHead : DetailProperty = {
        labelName: 'dischargeHead',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.dischargeHead',
    };
    static readonly incomingDiameter : DetailProperty = {
        labelName: 'incomingDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
    };
    static readonly outgoingDiameter : DetailProperty = {
        labelName: 'outgoingDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
    };
    static readonly portToPort : DetailProperty = {
        labelName: 'portToPort',
        objectPropertyName: 'portToPortLength',
    };
    static readonly connectionType : DetailProperty = {
        labelName: 'connectionType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionType1',
    };
    static readonly nominalVolumeFlowRate : DetailProperty = {
        labelName: 'nominalVolumeFlowRate',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.nominalVolumeFlowRate',
    };
    static readonly dischargeHeadAtNominalFlowRate : DetailProperty = {
        labelName: 'dischargeHeadAtNominalFlowRate',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.dischargeHeadAtNominalFlowRate',
    };
    static readonly temperatureRange : DetailProperty = {
        labelName: 'temperatureRange',
        objectPropertyName: 'temperatureRange',
    };
    static readonly motorPower : DetailProperty = {
        labelName: 'motorPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.motorPower',
    };
    static readonly perforationType : DetailProperty = {
        labelName: 'perforationType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.perforationType',
    };
    static readonly insulationType : DetailProperty = {
        labelName: 'insulationType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.insulationType',
    };
    static readonly installationType : DetailProperty = {
        labelName: 'installationType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.installationType',
    };
    static readonly numberOfLoops : DetailProperty = {
        labelName: 'numberOfLoops',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfLoops',
    };
    static readonly coolingPower : DetailProperty = {
        labelName: 'coolingPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingPower',
    };
    static readonly heatingPower : DetailProperty = {
        labelName: 'heatingPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPower',
    };
    static readonly pressureClass : DetailProperty = {
        labelName: 'pressureClass',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureClass',
    };
    static readonly nExponent : DetailProperty = {
        labelName: 'nExponent',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.nExponent',
    };
    static readonly waterContent : DetailProperty = {
        labelName: 'waterContent',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.waterContent',
    };
    static readonly subcategory : DetailProperty = {
        labelName: 'subcategory',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.subcategory',
    };
    static readonly power : DetailProperty = {
        labelName: 'power',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.power',
    };
    static readonly heatingPowerAt20C : DetailProperty = {
        labelName: 'heatingPowerAt20C',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C7565',
    };
    static readonly maximumMediumTemperature : DetailProperty = {
        labelName: 'maximumMediumTemperature',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumMediumTemperature',
    };
    static readonly controlType : DetailProperty = {
        labelName: 'controlType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.controlType',
    };
}