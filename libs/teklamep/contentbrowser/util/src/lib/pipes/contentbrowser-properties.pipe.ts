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
      const controlType = this.contentDataService.getProperty(value, ComponentPropertyPathConstants.controlTypePath);
      return controlType !== this.noPropValue ? ControlType[Number(controlType)] : this.unknown;
    }

    if (path.includes(PropertyConstants.maximumMediumTemperature)) {
      const maximumMediumTemperature = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumMediumTemperaturePath
      );
      return maximumMediumTemperature !== this.noPropValue ? `${maximumMediumTemperature} bar` : this.unknown;
    }

    if (path.includes(PropertyConstants.connectionType1)) {
      const connectionType = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.connectionType1Path
      );
      return connectionType !== this.noPropValue ? ConnectionType[Number(connectionType)] : this.unknown;
    }

    if (path.includes(PropertyConstants.portToPortLength)) {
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

    if (path.includes(PropertyConstants.temperatureRange)) {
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

    if (path.includes(PropertyConstants.pressureStage)) {
      const pressureStage = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.pressureStagePath
      );
      return pressureStage !== this.noPropValue ? util.displayPNPressureStage(pressureStage) : this.unknown;
    }

    if (path.includes(PropertyConstants.diameter2Description)) {
      const diameterDescription = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.diameter2DescriptionPath
      );
      return diameterDescription !== this.noPropValue ? this.setDisplayDiameter(diameterDescription) : this.unknown;
    }

    if (path.includes(PropertyConstants.diameter1Description)) {
      const diameter1Description = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.diameter1DescriptionPath
      );
      return diameter1Description !== this.noPropValue ? this.setDisplayDiameter(diameter1Description) : this.unknown;
    }

    if (path.includes(PropertyConstants.maximumPressureDifference)) {
      const maximumDifferentialPressure = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumPressureDifferencePath
      );
      return maximumDifferentialPressure !== this.noPropValue ? util.displayDifferentialPressureUnit(maximumDifferentialPressure) : this.unknown;
    }

    if (path.includes(PropertyConstants.maximumDifferentialPressureAt20C)) {
      const maximumDifferentialPressure = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.maximumDifferentialPressureAt20CPath
      );
      return maximumDifferentialPressure !== this.noPropValue ? util.displayDifferentialPressureUnit(maximumDifferentialPressure) : this.unknown;
    }

    if (path.includes(PropertyConstants.lengthAndHeight)) {
      let length = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productLengthPath
        );
      let height = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productHeightPath
        );

      length = length === this.noPropValue ? this.unknown : length;
      height = height === this.noPropValue ? this.unknown : height;

      return length + ' x ' + height;
    }

    if (path.includes(PropertyConstants.lengthWidthHeight)) {
      let length = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productLengthPath
        );
      let width = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productWidthPath
        );
      let height = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productHeightPath
        );

      length = length === this.noPropValue ? this.unknown : length;
      width = width === this.noPropValue ? this.unknown : width;
      height = height === this.noPropValue ? this.unknown : height;

      return length + ' x ' + width + ' x ' + height;
    }

    if (path.includes(PropertyConstants.productLength)) {
      const length = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productLengthPath
        );
      return length !== this.noPropValue ? util.displayMilimetersDiameters(length) : this.unknown;  
    }

    if (path.includes(PropertyConstants.productHeight))  {
      const height = this.contentDataService.getProperty(
        value,
        ComponentPropertyPathConstants.productHeightPath
        );
      return height !== this.noPropValue ? util.displayMilimetersDiameters(height) : this.unknown;
    }

    if (path.includes(PropertyConstants.productWidth))  {
      const width = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.productWidthPath
        );
      return width !== this.noPropValue ? util.displayMilimetersDiameters(width) : this.unknown;
    }

    if (path.includes(PropertyConstants.subcategory))  {
      const subcategory = this.contentDataService.getProperty(
        value, 
        ComponentPropertyPathConstants.subcategoryPath
        );
      return subcategory !== this.noPropValue ? util.getLowerCaseDisplayName(subcategory) : this.unknown;
    }

    if (path.includes(PropertyConstants.dischargeHead)) {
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
}
