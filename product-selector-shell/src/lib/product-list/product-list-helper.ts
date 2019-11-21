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
import { ControlType } from 'libs/ps/util/src/lib/models/controlType';

export class ProductListHelper {
  private static readonly stringEmpty = '';
  private static readonly noPropValue = '-';

  static parseEntities(
    data: any,
    manufacturersList: Array<Manufacturer>,
    dataService: DataAccessMsdsService,
    isPumpSelector: boolean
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

      const entity: Product = {
        category: dataService.getJsonProperty(element, util.readCategory),
        type: dataService.getJsonProperty(element, util.readCatalogType),
        manufacturerId: dataService.getJsonProperty(
          element,
          util.readManufacturerId
        ),
        manufacturerName: manufacturer ? manufacturer.name : this.noPropValue,
        productLineId: this.stringEmpty,
        id: dataService.getJsonProperty(element, util.readId),
        name: this.stringEmpty,
        diameter1Description: dataService.getJsonProperty(
          element,
          util.readD1Description
        ),
        diameter1: dataService.getJsonProperty(
          element,
          util.readD1,
          EType.Number
        ),
        diameter2Description: dataService.getJsonProperty(
          element,
          util.readD2Description
        ),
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
        image: imageUrl !== this.noPropValue ? imageUrl : util.noImage,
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
        trimbimUrl: url !== this.noPropValue ? url : undefined,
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

    return this.sortEntities(entities, isPumpSelector);
  }

  /**
   * Sort entities by manufacturer and category
   */
  private static sortEntities(
    entities: Array<Product>,
    isPumpSelector: boolean
  ) {
    const sortedEntities = Query(entities)
      .sortBy('manufacturerName')
      .toArray();
    if (isPumpSelector) {
      return Query(sortedEntities)
        .sortBy('specification')
        .toArray();
    }
    return Query(sortedEntities)
      .sortBy('category')
      .toArray();
  }
}
