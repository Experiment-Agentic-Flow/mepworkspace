/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { sortAlphabeticallyWithNumbersFunction } from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ICategoryMapper } from './category-mapper-interface';
import { FiltersLabelsConstants } from './filters-labels';

export class DefaultMapper implements ICategoryMapper {
  protected readonly filterManager: FilterManager;

  constructor(filterManager: FilterManager) {
    this.filterManager = filterManager;
  }

  createCategoryFilters(): void {
    if (
      this.filterManager.filterProperties.manufacturers &&
      !this.filterManager.filterProperties.manufacturers.length
    ) {
      this.createManufacturersFilter();
    }
    this.createProductSeriesFilter();
  }

  protected createManufacturersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.CheckboxDropdown,
      FiltersLabelsConstants.Manufacturers,
      null,
      null,
      ComponentPropertyPathConstants.ManufacturerNamePath,
      false,
      false,
      this.filterManager.dataService.getAllManufacturersForFilters(this.filterManager.filterProperties)
    );
  }

  protected createProductSeriesFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.ProductSeries,
      PropertyConstants.productSeries,
      PropertyConstants.stabiFilterProductSeries,
      ComponentPropertyPathConstants.productSeriesPath,
      false,
      false,
      this.filterManager.dataService.getAllPropertyValues(
        this.filterManager.filterProperties,
        ComponentPropertyPathConstants.productSeriesPath
      ),
      sortAlphabeticallyWithNumbersFunction
    );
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
        labelName: 'lengthXWidthXHeight',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
      },
      {
        labelName: 'articleNumber',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
      },
      {
        labelName: 'type',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
      },
      {
        labelName: 'diameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
      },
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
        labelName: 'productSeries',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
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
        labelName: 'length',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.length',
      },
      {
        labelName: 'width',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.width',
      },
      {
        labelName: 'height',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
      },
      {
        labelName: 'diameter',
        objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
      },
    ];
    return detailsMap;
  }
}
