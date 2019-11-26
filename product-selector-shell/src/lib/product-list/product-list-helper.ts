/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as util from '@contentselectorworkspacenew/ps/util';
import { Product } from '@contentselectorworkspacenew/ps/util';
import Query from 'devextreme/data/query';
import {
  DataAccessMsdsService,
  Manufacturer,
  EType
} from '@contentselectorworkspacenew/shared/data-access-msds';

import { ControlType } from '@contentselectorworkspacenew/ps/util';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';

export class ProductListHelper {
  static parseEntities(
    data: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService
  ): Array<Product> {
    const entities: Array<Product> = new Array<Product>();

    data.forEach((element: any) => {
      const imageUrl = dataService.getJsonProperty(element, util.image);
      const url = dataService.getJsonProperty(element, util.trimbimUrl);
      let manufacturer = null;

      if (manufacturersList && manufacturersList.length > 0) {
        manufacturer = manufacturersList.find(
          e =>
            e.id ===
            dataService.getJsonProperty(element, util.readManufacturerId)
        );
      }

      const d1Description = dataService.getJsonProperty(
        element,
        util.readD1Description
      );
      const d2Description = dataService.getJsonProperty(
        element,
        util.readD2Description
      );
      const entity: Product = {
        category: dataService.getJsonProperty(element, util.readCategory),
        type: dataService.getJsonProperty(element, util.readCatalogType),
        manufacturerId: dataService.getJsonProperty(
          element,
          util.readManufacturerId
        ),
        manufacturerName: manufacturer ? manufacturer.name : util.noPropValue,
        productLineId: util.stringEmpty,
        id: dataService.getJsonProperty(element, util.readId),
        name: util.stringEmpty,
        diameter1Description: d1Description,
        diameter1DisplayingValue: this.setDisplayDiameter(d1Description),
        diameter1: dataService.getJsonProperty(
          element,
          util.readD1,
          EType.Number
        ),
        diameter2Description: d2Description,
        diameter2DisplayingValue: this.setDisplayDiameter(d2Description),
        diameter2: dataService.getJsonProperty(
          element,
          util.readD2,
          EType.Number
        ),
        valveAngle: dataService.getJsonProperty(
          element,
          util.readValveAngle,
          EType.Number
        ),
        pressureStage: dataService.getJsonProperty(
          element,
          util.readPressureStage,
          EType.Number
        ),
        image: imageUrl !== util.noPropValue ? imageUrl : util.noImage,
        maximumPressureDifference: dataService.getJsonProperty(
          element,
          util.readMaxPressureDiff,
          EType.Number
        ),
        minimumMediumTemperature: dataService.getJsonProperty(
          element,
          util.readMinTem,
          EType.Number
        ),
        maximumMediumTemperature: dataService.getJsonProperty(
          element,
          util.readMaxTem,
          EType.Number
        ),
        articleNumber: dataService.getJsonProperty(
          element,
          util.readArticleNumber
        ),
        gtin: dataService.getJsonProperty(element, util.readGTIN),
        trimbimUrl: url !== util.noPropValue ? url : undefined,
        specification: dataService.getJsonProperty(
          element,
          util.readSpecification
        ),
        etim: dataService.getJsonProperty(element, util.readETIM),
        controlType: isNaN(
          dataService.getJsonProperty(element, util.readControlType)
        )
          ? ControlType.Unknown
          : (dataService.getJsonProperty(
              element,
              util.readControlType,
              EType.Number
            ) as ControlType),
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
        nominalVolumeFlowRate: dataService.getJsonProperty(
          element,
          util.readNominalVolumeFlowRate,
          EType.Number
        ),
        connectionType: dataService.getJsonProperty(
          element,
          util.readConnectionType,
          EType.Number
        ),
        motorPower: dataService.getJsonProperty(
          element,
          util.readMotorPower,
          EType.Number
        ),
        dischargeHead: dataService.getJsonProperty(
          element,
          util.readDischargeHead,
          EType.Number
        )
      };

      entities.push(entity);
    });

    return this.sortEntities(entities);
  }

  /**
   * Sort entities by manufacturerName and specification
   */
  private static sortEntities(entities: Array<Product>) {
    return Query(entities)
      .sortBy(nameof<Product>('manufacturerName'))
      .thenBy(nameof<Product>('specification'))
      .toArray();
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
