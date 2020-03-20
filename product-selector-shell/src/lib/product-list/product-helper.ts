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
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import * as msdsAttributes from '@contentselectorworkspacenew/shared/data-access-msds';

export class ProductHelper {
  private static readonly controlTypeEnum: typeof util.ControlType =
    util.ControlType;
  private static readonly connectionTypeEnum: typeof util.ConnectionType =
    util.ConnectionType;
  private static readonly unknown = 'unknown';
  private static readonly noPropValue = '-';

  /**
   * Parses entities
   * @param data :any
   * @param manufacturersList: Array<Manufacturer>
   * @param dataService: DataAccessMsdsService
   * @returns entities: Array<util.Product>
   */
  static parseEntities(
    data: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService
  ): Array<util.Product> {
    const entities: Array<util.Product> = new Array<util.Product>();

    data.forEach((element: any) => {
      entities.push(this.parseEntity(element, manufacturersList, dataService));
    });

    return this.sortEntities(entities);
  }

  /**
   * Parses edit product
   * @param elementQueryResult : any
   * @param manufacturersList: Array<Manufacturer>
   * @param dataService : DataAccessMsdsService
   * @returns edit product :Observable<Product>
   */
  static parseEditProduct(
    elementQueryResult: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService
  ): Observable<util.Product> {
    if (!elementQueryResult) {
      return of(null);
    }
    const parsedEditProduct = this.parseEntity(
      elementQueryResult,
      manufacturersList,
      dataService
    );

    const elementHasCorrectCategory =
      UserConfig.Category === util.pumpBaseCategory
        ? util.pumpsSubcategories.includes(
            parsedEditProduct.category.toUpperCase()
          )
        : util.valvesSubcategories.includes(
            parsedEditProduct.category.toUpperCase()
          );
    if (
      !parsedEditProduct ||
      (parsedEditProduct && !elementHasCorrectCategory)
    ) {
      return of(null);
    }
    if (parsedEditProduct.manufacturerId !== this.unknown) {
      return dataService
        .getManufacturerById(parsedEditProduct.manufacturerId)
        .pipe(map(result => (result ? parsedEditProduct : null)));
    }
    return of(null);
  }

  /**
   * Parses entity
   * @param elementQueryResult : any
   * @param manufacturersList : Array<Manufacturer>
   * @param dataService : DataAccessMsdsService
   * @returns  parsed entity
   */
  static parseEntity(
    elementQueryResult: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService
  ) {
    const manufacturer = this.getManufacturerById(
      dataService,
      elementQueryResult,
      manufacturersList
    );

    const entity: util.Product = {
      category: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.itemCategory
      ),
      type: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.catalogType
      ),
      manufacturerId: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.itemManufacturerId
      ),
      manufacturerName: manufacturer ? manufacturer.name : util.noPropValue,
      productLineId: util.stringEmpty,
      id: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.id
      ),
      name: util.stringEmpty,
      diameter1Description: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d1Description,
        { dataType: EType.Number }
      ),
      diameter1DisplayingValue: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d1Description,
        { diameterType: true }
      ),
      diameter1: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d1,
        { dataType: EType.Number }
      ),
      diameter2Description: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d2Description,
        { dataType: EType.Number }
      ),
      diameter2DisplayingValue: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d2Description,
        { diameterType: true }
      ),
      diameter2: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.d2,
        { dataType: EType.Number }
      ),
      valveAngle: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.valveAngle,
        { dataType: EType.Number }
      ),
      pressureStage: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.pressureStage,
        { dataType: EType.Number },
        { value: 'PN ', frontPosition: true }
      ),
      image: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.imageUrl,
        { defaultValue: util.noImage }
      ),
      maximumPressureDifference: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.maximumPressureDifference,
        { dataType: EType.Number },
        { value: ' bar', frontPosition: false }
      ),
      minimumMediumTemperature: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.minimumMediumTemperature,
        { dataType: EType.Number },
        { value: ' °C', frontPosition: false }
      ),
      maximumMediumTemperature: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.maximumMediumTemperature,
        { dataType: EType.Number },
        { value: ' °C', frontPosition: false }
      ),
      temperatureRange: undefined,
      articleNumber: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.articleNumber
      ),
      gtin: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.gtin
      ),
      trimbimUrl: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.trimbimUrl
      ),
      specification: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.specification
      ),
      etim: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.etimArticleClass
      ),
      controlType: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.controlType,
        { enumTypeOf: this.controlTypeEnum, dataType: EType.Number }
      ),
      portToPortLength: ((((((dataService.getJsonProperty(
        elementQueryResult,
        msdsAttributes.length1,
        EType.Number
      ) as number) +
        dataService.getJsonProperty(
          elementQueryResult,
          msdsAttributes.length2,
          EType.Number
        )) as number) +
        dataService.getJsonProperty(
          elementQueryResult,
          msdsAttributes.externalLength1,
          EType.Number
        )) as number) +
        dataService.getJsonProperty(
          elementQueryResult,
          msdsAttributes.externalLength2,
          EType.Number
        )) as number,
      portToPortLengthDisplayingValue: undefined,
      nominalVolumeFlowRate: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.nominalVolumeFlowRate,
        { dataType: EType.Number },
        { value: ' m³/h', frontPosition: false }
      ),
      connectionType: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.connectionType,
        { enumTypeOf: this.connectionTypeEnum, dataType: EType.Number }
      ),
      motorPower: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.motorPower,
        { dataType: EType.Number },
        { value: ' watt', frontPosition: false }
      ),
      dischargeHead: this.getParsedProductProperty(
        dataService,
        elementQueryResult,
        msdsAttributes.dischargeHead,
        { dataType: EType.Number },
        { value: ' m', frontPosition: false }
      )
    };

    // For the properties that were unparsed, we can't apply the generic method
    entity.temperatureRange = this.parseTemperatureRange(entity);
    entity.portToPortLengthDisplayingValue = this.parsePortToPortLength(entity);

    return entity;
  }

  /**
   * Gets manufacturer by id
   * @param dataService: DataAccessMsdsService
   * @param queryResult:any
   * @param manufacturersList: Array<Manufacturer>
   * @returns  Manufacturer
   */
  private static getManufacturerById(
    dataService: DataAccessMsdsService,
    queryResult: any,
    manufacturersList: Array<Manufacturer>
  ): Manufacturer {
    let manufacturer: Manufacturer = null;

    if (manufacturersList && manufacturersList.length > 0) {
      manufacturer = manufacturersList.find(
        e =>
          e.id ===
          dataService.getJsonProperty(
            queryResult,
            msdsAttributes.itemManufacturerId
          )
      );
    }
    return manufacturer;
  }
  /**
   * Parses temperature range
   * @param entity : util.Product
   * @returns temperature range
   */
  private static parseTemperatureRange(entity: util.Product): string {
    return entity.minimumMediumTemperature !== this.unknown &&
      entity.maximumMediumTemperature !== this.unknown
      ? `${entity.minimumMediumTemperature} - ${entity.maximumMediumTemperature}`
      : this.unknown;
  }

  /**
   * Parses port to port length
   * @param entity : util.Product
   * @returns port to port length
   */
  private static parsePortToPortLength(entity: util.Product): string {
    return isNaN(entity.portToPortLength)
      ? this.unknown
      : `${entity.portToPortLength.toString()} mm`;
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

  /**
   * Gets parsed product property
   * @param dataService: DataAccessMsdsService
   * @param element: any
   * @param jsonAccessPath : string
   * @param [propertyDataOptions] : PropertyDataOptions
   * @param [additionalString]: AdditionalString
   * @returns parsed product property
   */
  private static getParsedProductProperty(
    dataService: DataAccessMsdsService,
    element: any,
    jsonAccessPath: string,
    propertyDataOptions?: util.PropertyDataOptions,
    additionalString?: util.AdditionalString
  ): any {
    if (!!propertyDataOptions === false) {
      const stringValue = dataService.getJsonProperty(element, jsonAccessPath);

      return stringValue === this.noPropValue
        ? this.unknown
        : this.combineStrings(additionalString, stringValue.toString());
    }

    const value = dataService.getJsonProperty(
      element,
      jsonAccessPath,
      propertyDataOptions.dataType
    );

    const returnValue = this.evaluatePropertyOption(propertyDataOptions, value);

    // If it's needed, we add an additional string
    return returnValue === this.unknown
      ? this.unknown
      : this.combineStrings(additionalString, returnValue);
  }

  /**
   * Combines strings
   * @param additionalElement: any
   * @param currentValue:string
   * @returns  combined property:string
   */
  private static combineStrings(
    additionalElement: util.AdditionalString,
    currentValue: string
  ): string {
    return additionalElement && additionalElement.value
      ? additionalElement.frontPosition
        ? additionalElement.value + currentValue
        : currentValue + additionalElement.value
      : currentValue;
  }

  /**
   * Evaluates property option
   * @param propertyDataOptions: PropertyDataOptions
   * @param value: any
   * @returns  property on unkonwn
   */
  private static evaluatePropertyOption(
    propertyDataOptions: util.PropertyDataOptions,
    value: any
  ) {
    let returnValue: string;
    switch (true) {
      // If the value doesn't exist, we return unknown or the desired default value
      case value === this.noPropValue:
        returnValue = propertyDataOptions.defaultValue
          ? propertyDataOptions.defaultValue
          : this.unknown;
        break;
      // If value is NaN we return unknown
      case isNaN(value) && value.toString() === 'NaN':
        returnValue = this.unknown;
        break;
      // If value is part of an enum, we convert the integer value to the desired string value
      case !!propertyDataOptions.enumTypeOf:
        returnValue = propertyDataOptions.enumTypeOf[value];
        break;
      // If the value is representing a diameter, we make sure the value is parsed properly
      case propertyDataOptions.diameterType:
        returnValue = this.setDisplayDiameter(value.toString());
        break;
      // The value doesn't have any special features so we return the string value
      default:
        returnValue = value.toString();
        break;
    }
    return returnValue;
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

    if (diameterDescription.toUpperCase().includes(util.dnUnit)) {
      return util.displayDnDiameters(diameterDescription);
    }
    return diameterDescription + util.mmExtension;
  }
}
