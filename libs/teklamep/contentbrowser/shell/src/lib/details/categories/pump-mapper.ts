/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  diametersSortingFunction,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  dnUnit,
  inchesDataBaseExtension,
  inchUnit,
  mmUnit,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { FiltersLabelsConstants } from './filters-labels';

export class PumpMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    super.createCategoryFilters();
    this.createDiametersFilter();
  }

  private createDiametersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.Diameters,
      PropertyConstants.diameter1Description,
      PropertyConstants.stabiFilterDiameter1Description,
      ComponentPropertyPathConstants.diameter1DescriptionPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(
        this.filterManager.filterProperties,
        ComponentPropertyPathConstants.diameter1DescriptionPath
      ),
      diametersSortingFunction,
      this.getDiameterGroupName,
      this.getDiameterDisplayName
    );
  }

  private getDiameterGroupName(itemName: string) {
    return itemName.includes(dnUnit) ? dnUnit : itemName.includes(inchesDataBaseExtension) ? inchUnit : mmUnit;
  }

  private getDiameterDisplayName(itemName: string) {
    return itemName.includes(dnUnit)
      ? displayDnDiameters(itemName)
      : itemName.includes(inchesDataBaseExtension)
      ? displayInchesDiameters(itemName)
      : displayMilimetersDiameters(itemName);
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      {
        labelName: 'manufacturer',
        objectPropertyName: 'product.manufacturerName',
      },
      {
        labelName: 'productSeries',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
      },
      {
        labelName: 'specification',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
      },
      {
        labelName: 'articleNumber',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
      },
      {
        labelName: 'diameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
      },
      {
        labelName: 'dischargeHead',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.dischargeHead',
      }
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      {
        labelName: 'category',
        objectPropertyName: 'product.componentGroup',
      },
      {
        labelName: 'manufacturer',
        objectPropertyName: 'product.manufacturerName',
      },
      {
        labelName: 'specification',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
      },
      {
        labelName: 'type',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
      },
      {
        labelName: 'articleNumber',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
      },
      {
        labelName: 'gtin',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.gtin',
      },
      {
        labelName: 'etim',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etimArticleClass',
      },
      {
        labelName: 'incomingDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
      },
      {
        labelName: 'outgoingDiameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
      },
      {
        labelName: 'portToPort',
        objectPropertyName: 'portToPortLength',
      },
      {
        labelName: 'connectionType',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionType1',
      },
      {
        labelName: 'pressureStage',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
      },
      {
        labelName: 'nominalVolumeFlowRate',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.nominalVolumeFlowRate',
      },
      {
        labelName: 'dischargeHeadAtNominalFlowRate',   // TODO: check
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.dischargeHeadAtNominalFlowRate',
      },
      {
        labelName: 'temperatureRange',
        objectPropertyName: 'temperatureRange',
      },
      {
        labelName: 'mdpAt',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
      },
      {
        labelName: 'motorPower',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.motorPower',
      }
    ];
    return detailsMap;
  }
}
