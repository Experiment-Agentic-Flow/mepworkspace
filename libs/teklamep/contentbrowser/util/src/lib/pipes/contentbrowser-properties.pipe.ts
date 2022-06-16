/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  PropertyPath,
} from '@hcworkspace/teklamep/shared/content-service';
import { ContentDataService } from '../content-data.service';
import { ConnectionType } from '../models/connectionType';
import { ControlType } from '../models/controlType';
import * as util from './../util-data';

@Pipe({
  name: 'contentbrowserProperties',
})
export class ContentbrowserPropertiesPipe implements PipeTransform {
  private readonly unknown = 'Unknown';
  private readonly noPropValue = '-';
  private readonly pathMap = new Map<
    string,
    { propertyPath: PropertyPath; transformFunction: (string: string) => string }
  >([
    [
      PropertyConstants.controlType,
      {
        propertyPath: ComponentPropertyPathConstants.controlTypePath,
        transformFunction: (string: string) => ControlType[Number(string)],
      },
    ],
    [
      PropertyConstants.maximumMediumTemperature,
      {
        propertyPath: ComponentPropertyPathConstants.maximumMediumTemperaturePath,
        transformFunction: (string: string) => `${string} bar`,
      },
    ],
    [
      PropertyConstants.connectionType1,
      {
        propertyPath: ComponentPropertyPathConstants.connectionType1Path,
        transformFunction: (string: string) => ConnectionType[Number(string)],
      },
    ],
    [
      PropertyConstants.pressureStage,
      {
        propertyPath: ComponentPropertyPathConstants.pressureStagePath,
        transformFunction: (string: string) => util.displayPNPressureStage(string),
      },
    ],
    [
      PropertyConstants.diameter2Description,
      {
        propertyPath: ComponentPropertyPathConstants.diameter2DescriptionPath,
        transformFunction: (string: string) => this.setDisplayDiameter(string),
      },
    ],
    [
      PropertyConstants.diameter1Description,
      {
        propertyPath: ComponentPropertyPathConstants.diameter1DescriptionPath,
        transformFunction: (string: string) => this.setDisplayDiameter(string),
      },
    ],
    [
      PropertyConstants.maximumPressureDifference,
      {
        propertyPath: ComponentPropertyPathConstants.maximumPressureDifferencePath,
        transformFunction: (string: string) => util.displayDifferentialPressureUnit(string),
      },
    ],
    [
      PropertyConstants.maximumDifferentialPressureAt20C,
      {
        propertyPath: ComponentPropertyPathConstants.maximumDifferentialPressureAt20CPath,
        transformFunction: (string: string) => util.displayDifferentialPressureUnit(string),
      },
    ],
    [
      PropertyConstants.productLength,
      {
        propertyPath: ComponentPropertyPathConstants.productLengthPath,
        transformFunction: (string: string) => util.displayMilimetersDiameters(string),
      },
    ],
    [
      PropertyConstants.productHeight,
      {
        propertyPath: ComponentPropertyPathConstants.productHeightPath,
        transformFunction: (string: string) => util.displayMilimetersDiameters(string),
      },
    ],
    [
      PropertyConstants.productWidth,
      {
        propertyPath: ComponentPropertyPathConstants.productWidthPath,
        transformFunction: (string: string) => util.displayMilimetersDiameters(string),
      },
    ],
    [
      PropertyConstants.subcategory,
      {
        propertyPath: ComponentPropertyPathConstants.subcategoryPath,
        transformFunction: (string: string) => util.getLowerCaseDisplayName(string),
      },
    ],
  ]);

  constructor(public contentDataService: ContentDataService) {}

  private setDisplayDiameter(diameterDescription: string) {
    if (diameterDescription.includes(util.inchesDataBaseExtension)) {
      return util.displayInchesDiameters(diameterDescription);
    }

    if (diameterDescription.toUpperCase().includes(util.dnUnit)) {
      return util.displayDnDiameters(diameterDescription);
    }

    return util.displayMilimetersDiameters(diameterDescription);
  }

  transform(value: any, path: string): any {
    const pathKey = path.substring(path.lastIndexOf('.') + 1);

    var transformedValue = this.trySimpleTransform(value, pathKey);
    if (transformedValue) {
      return transformedValue;
    }

    if (pathKey === PropertyConstants.portToPortLength) {
      const length1 = Number(this.contentDataService.getProperty(value, ComponentPropertyPathConstants.length1Path));
      const length2 = Number(this.contentDataService.getProperty(value, ComponentPropertyPathConstants.length2Path));
      const externalLength1 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.externalLength1Path)
      );
      const externalLength2 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.externalLength2Path)
      );
      const portToPortLength = length1 + length2 + externalLength1 + externalLength2;
      return isNaN(portToPortLength) ? this.unknown : `${portToPortLength.toString()} mm`;
    }

    if (pathKey === PropertyConstants.temperatureRange) {
      const minimumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.minimumMediumTemperaturePath
      );
      const maximumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumMediumTemperaturePath
      );
      return minimumMediumTemperature !== this.noPropValue && maximumMediumTemperature !== this.noPropValue
        ? `${minimumMediumTemperature} °C - ${maximumMediumTemperature} °C`
        : this.unknown;
    }

    if (pathKey === PropertyConstants.lengthAndHeight) {
      let length = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.productLengthPath);
      let height = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.productHeightPath);

      length = length === this.noPropValue ? this.unknown : length;
      height = height === this.noPropValue ? this.unknown : height;

      return length + ' x ' + height;
    }

    if (pathKey === PropertyConstants.lengthWidthHeight) {
      let length = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.productLengthPath);
      let width = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.productWidthPath);
      let height = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.productHeightPath);

      length = length === this.noPropValue ? this.unknown : length;
      width = width === this.noPropValue ? this.unknown : width;
      height = height === this.noPropValue ? this.unknown : height;

      return length + ' x ' + width + ' x ' + height;
    }

    if (pathKey === PropertyConstants.dischargeHead) {
      const dischargeHead = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.dischargeHeadPath)
      );
      const dischargeHeadAtNominalFlowRate = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.dischargeHeadAtNominalFlowRatePath)
      );

      return isNaN(dischargeHead) ? dischargeHeadAtNominalFlowRate.toString() : dischargeHead.toString();
    }

    if (path.includes(PropertyConstants.tankDiameter)) {
      const tankDiameter = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.tankDiameterPath
      );
      return tankDiameter !== this.noPropValue ? util.displayMilimetersDiameters(tankDiameter) : this.unknown;
    }
    
    return value;
  }

  /**
   * Try to return a transformed value based on the path map
   * @param path
   */
  private trySimpleTransform(value: any, pathKey: string) {
    let result = this.pathMap.get(pathKey);
    if (!result) {
      return result;
    }
    const componentProperty = this.contentDataService.getProperty(value, result.propertyPath);
    return componentProperty !== this.noPropValue ? result.transformFunction(componentProperty) : this.unknown;
  }
}
