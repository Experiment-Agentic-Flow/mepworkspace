/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as util from '@contentselectorworkspacenew/ps/util';
import {
  DataAccessMsdsService,
  Manufacturer,
  EType
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { sortObjectsArrayByProperties } from '@contentselectorworkspacenew/shared/utils/helpers';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';
import {
  ConnectionType,
  ControlType,
  PropertyDataOptions,
  AdditionalString
} from '@contentselectorworkspacenew/ps/util';

export class ProductListHelper {
  private static controlTypeEnum: typeof ControlType = ControlType;
  private static connectionTypeEnum: typeof ConnectionType = ConnectionType;
  private static unknown = 'unknown';
  private static noPropValue = '-';

  static parseEntities(
    data: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService
  ): Array<util.Product> {
    const entities: Array<util.Product> = new Array<util.Product>();

    data.forEach((element: any) => {
      let manufacturer = null;

      if (manufacturersList && manufacturersList.length > 0) {
        manufacturer = manufacturersList.find(
          e =>
            e.id ===
            dataService.getJsonProperty(element, util.readManufacturerId)
        );
      }

      const entity: util.Product = {
        category: this.getParsedProductProperty(
          dataService,
          element,
          util.readCategory
        ),
        type: this.getParsedProductProperty(
          dataService,
          element,
          util.readCatalogType
        ),
        manufacturerId: this.getParsedProductProperty(
          dataService,
          element,
          util.readManufacturerId
        ),
        manufacturerName: manufacturer ? manufacturer.name : util.noPropValue,
        productLineId: util.stringEmpty,
        id: this.getParsedProductProperty(dataService, element, util.readId),
        name: util.stringEmpty,
        diameter1Description: this.getParsedProductProperty(
          dataService,
          element,
          util.readD1Description,
          { dataType: EType.Number }
        ),
        diameter1DisplayingValue: this.getParsedProductProperty(
          dataService,
          element,
          util.readD1Description,
          { diameterType: true }
        ),
        diameter1: this.getParsedProductProperty(
          dataService,
          element,
          util.readD1,
          { dataType: EType.Number }
        ),
        diameter2Description: this.getParsedProductProperty(
          dataService,
          element,
          util.readD2Description,
          { dataType: EType.Number }
        ),
        diameter2DisplayingValue: this.getParsedProductProperty(
          dataService,
          element,
          util.readD2Description,
          { diameterType: true }
        ),
        diameter2: this.getParsedProductProperty(
          dataService,
          element,
          util.readD2,
          { dataType: EType.Number }
        ),
        valveAngle: this.getParsedProductProperty(
          dataService,
          element,
          util.readValveAngle,
          { dataType: EType.Number }
        ),
        pressureStage: this.getParsedProductProperty(
          dataService,
          element,
          util.readPressureStage,
          { dataType: EType.Number },
          { value: 'PN ', frontPosition: true }
        ),
        image: this.getParsedProductProperty(
          dataService,
          element,
          util.readImage,
          { defaultValue: util.noImage }
        ),
        maximumPressureDifference: this.getParsedProductProperty(
          dataService,
          element,
          util.readMaxPressureDiff,
          { dataType: EType.Number },
          { value: ' bar', frontPosition: false }
        ),
        minimumMediumTemperature: this.getParsedProductProperty(
          dataService,
          element,
          util.readMinTem,
          { dataType: EType.Number },
          { value: ' °C', frontPosition: false }
        ),
        maximumMediumTemperature: this.getParsedProductProperty(
          dataService,
          element,
          util.readMaxTem,
          { dataType: EType.Number },
          { value: ' °C', frontPosition: false }
        ),
        temperatureRange: undefined,
        articleNumber: this.getParsedProductProperty(
          dataService,
          element,
          util.readArticleNumber
        ),
        gtin: this.getParsedProductProperty(
          dataService,
          element,
          util.readGTIN
        ),
        trimbimUrl: this.getParsedProductProperty(
          dataService,
          element,
          util.readTrimbimUrl
        ),
        specification: this.getParsedProductProperty(
          dataService,
          element,
          util.readSpecification
        ),
        etim: this.getParsedProductProperty(
          dataService,
          element,
          util.readETIM
        ),
        controlType: this.getParsedProductProperty(
          dataService,
          element,
          util.readControlType,
          { enumTypeOf: this.controlTypeEnum, dataType: EType.Number }
        ),
        portToPortLength:
          dataService.getJsonProperty(element, util.readLength1, EType.Number) +
          dataService.getJsonProperty(element, util.readLength2, EType.Number) +
          dataService.getJsonProperty(
            element,
            util.readExternalLength1,
            EType.Number
          ) +
          dataService.getJsonProperty(
            element,
            util.readExternalLength2,
            EType.Number
          ),
        portToPortLengthDisplayingValue: undefined,
        nominalVolumeFlowRate: this.getParsedProductProperty(
          dataService,
          element,
          util.readNominalVolumeFlowRate,
          { dataType: EType.Number },
          { value: ' m³/h', frontPosition: false }
        ),
        connectionType: this.getParsedProductProperty(
          dataService,
          element,
          util.readConnectionType,
          { enumTypeOf: this.connectionTypeEnum, dataType: EType.Number }
        ),
        motorPower: this.getParsedProductProperty(
          dataService,
          element,
          util.readMotorPower,
          { dataType: EType.Number },
          { value: ' watt', frontPosition: false }
        ),
        dischargeHead: this.getParsedProductProperty(
          dataService,
          element,
          util.readDischargeHead,
          { dataType: EType.Number },
          { value: ' m', frontPosition: false }
        )
      };

      // For the properties that were unparsed, we can't apply the generic method
      entity.temperatureRange = this.parseTemperatureRange(entity);
      entity.portToPortLengthDisplayingValue = this.parsePortToPortLength(
        entity
      );

      entities.push(entity);
    });

    return this.sortEntities(entities);
  }

  private static parseTemperatureRange(entity: util.Product): string {
    return entity.minimumMediumTemperature !== this.unknown &&
      entity.maximumMediumTemperature !== this.unknown
      ? entity.minimumMediumTemperature +
          ' - ' +
          entity.maximumMediumTemperature
      : this.unknown;
  }

  private static parsePortToPortLength(entity: util.Product): string {
    return isNaN(entity.portToPortLength)
      ? this.unknown
      : entity.portToPortLength + ' mm';
  }

  /**
   * Sort entities by manufacturerName and specification
   */
  private static sortEntities(entities: Array<util.Product>) {
    return sortObjectsArrayByProperties(
      entities,
      nameof<util.Product>('manufacturerName'),
      nameof<util.Product>('specification')
    );
  }

  private static getParsedProductProperty(
    dataService: DataAccessMsdsService,
    element: any,
    jsonAccessPath: string,
    propertyDataOptions?: PropertyDataOptions,
    additionalString?: AdditionalString
  ): any {
    // First, we get the value from JSON
    const value = dataService.getJsonProperty(
      element,
      jsonAccessPath,
      !!propertyDataOptions ? propertyDataOptions.dataType : undefined
    );
    let returnValue;

    // We evaluate the result and parse it accordingly
    switch (true) {
      // If the value doesn't exist, we return unknown or the desired default value
      case value === null || value === undefined || value === this.noPropValue:
        returnValue =
          !!propertyDataOptions && !!propertyDataOptions.defaultValue
            ? propertyDataOptions.defaultValue
            : this.unknown;
        break;
      // If value is NaN we return unknown
      case isNaN(value) && value.toString() === 'NaN':
        returnValue = this.unknown;
        break;
      // If value is part of an enum, we convert the integer value to the desired string value
      case !!propertyDataOptions && !!propertyDataOptions.enumTypeOf:
        returnValue = propertyDataOptions.enumTypeOf[value];
        break;
      // If the value is representing a diameter, we make sure the value is parsed properly
      case !!propertyDataOptions && !!propertyDataOptions.diameterType:
        returnValue = this.setDisplayDiameter(value.toString());
        break;
      // The value doesn't have any special features so we return the string value
      default:
        returnValue = value.toString();
        break;
    }

    // If it's needed, we add an additional string
    return additionalString &&
      additionalString.value &&
      returnValue !== this.unknown
      ? additionalString.frontPosition
        ? additionalString.value + returnValue
        : returnValue + additionalString.value
      : returnValue;
  }

  /**
   * Set extension for display diameter
   * param: diameterDescription: string
   */
  private static setDisplayDiameter(diameterDescription: string) {
    if (!diameterDescription || diameterDescription === util.noPropValue) {
      return util.noPropValue;
    }

    if (diameterDescription.includes(util.inchesDataBaseExtension)) {
      return util.displayInchesDiameters(diameterDescription);
    }

    if (diameterDescription.toUpperCase().includes(util.dnType)) {
      return util.displayDnDiameters(diameterDescription);
    }
    return diameterDescription + util.mmExtension;
  }
}
