/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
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
    if (path.includes(PropertyConstants.controlType)) {
      const controlType = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.controlTypePath,
        true
      );
      return controlType !== this.noPropValue ? ControlType[Number(controlType)] : this.unknown;
    }

    if (path.includes(PropertyConstants.maximumMediumTemperature)) {
      const maximumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumMediumTemperaturePath,
        true
      );
      return maximumMediumTemperature !== this.noPropValue ? `${maximumMediumTemperature} bar` : this.unknown;
    }

    if (path.includes(PropertyConstants.connectionType1)) {
      const connectionType = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.connectionType1Path,
        true
      );
      return connectionType !== this.noPropValue ? ConnectionType[Number(connectionType)] : this.unknown;
    }

    if (path.includes(PropertyConstants.portToPortLength)) {
      const length1 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.length1Path, true)
      );
      const length2 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.length2Path, true)
      );
      const externalLength1 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.externalLength1Path, true)
      );
      const externalLength2 = Number(
        this.contentDataService.getProperty(value, ComponentPropertyPathConstants.externalLength2Path, true)
      );
      const portToPortLength = length1 + length2 + externalLength1 + externalLength2;
      return isNaN(portToPortLength) ? this.unknown : `${portToPortLength.toString()} mm`;
    }

    if (path.includes(PropertyConstants.temperatureRange)) {
      const minimumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.minimumMediumTemperaturePath,
        true
      );
      const maximumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumMediumTemperaturePath,
        true
      );
      return minimumMediumTemperature !== this.noPropValue && maximumMediumTemperature !== this.noPropValue
        ? `${minimumMediumTemperature} °C - ${maximumMediumTemperature} °C`
        : this.unknown;
    }

    if (path.includes(PropertyConstants.pressureStage)) {
      const pressureStage = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.pressureStagePath,
        true
      );
      return pressureStage !== this.noPropValue ? `PN ${pressureStage}` : this.unknown;
    }

    if (path.includes(PropertyConstants.diameter2Description)) {
      const diameterDescription = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.diameter2DescriptionPath,
        true
      );
      return diameterDescription !== this.noPropValue ? this.setDisplayDiameter(diameterDescription) : this.unknown;
    }

    if (path.includes(PropertyConstants.maximumPressureDifference)) {
      const maximumDifferentialPressure = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumPressureDifferencePath,
        true
      );
      return maximumDifferentialPressure !== this.noPropValue ? `${maximumDifferentialPressure} bar` : this.unknown;
    }

    return value;
  }
}
