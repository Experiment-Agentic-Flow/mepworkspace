/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { ScrollBarResult } from '@hcworkspace/teklamep/shared/entity-list';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as mapper from './entity-mapper';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { Subject } from 'rxjs';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { DropdownFilter, DropdownFilterItem, FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { Guid } from 'guid-typescript';
import { first } from 'rxjs/operators';
@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  resetEntityListSubject = new Subject<any>();

  currentError: any;

  filterProperties: FilterProperties;
  currentIndex = 1;
  pageSize = 11;

  product: any = undefined;

  showDetailProperties: DetailProperty[] = [];
  showListProperties: DetailProperty[] = [];

  disabledFilters = false;
  resetFiltersSubject = new Subject<any>();
  filterData = new FilterData();
  representationFiles: { trimbimUrl: string; image: string } = { image: undefined, trimbimUrl: undefined };

  constructor(
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly dataService: ContentDataService
  ) {}

  ngOnInit() {
    ContentDataService.components.haveloaded = false;
    this.showListProperties = mapper.flangeListMap;
    this.setError();
    this.setFilters();
    this.initializeFilters();
  }

  initializeFilters() {
    if (!this.filterProperties) {
      return;
    }
    this.filterData.dataSource = [];
    if (this.filterProperties.manufacturers && this.filterProperties.manufacturers.length === 0) {
      const manufacturersDropdownFilter = new DropdownFilter();
      manufacturersDropdownFilter.filterType = FilterType.CheckboxDropdown;
      manufacturersDropdownFilter.label = 'Manufacturers';

      this.dataService
        .getAllManufacturersForFilters(this.filterProperties)
        .then(
          (data) =>
            (manufacturersDropdownFilter.data = [...new Set(data)].map(
              (item: any) => new DropdownFilterItem(Guid.create().toString(), item)
            ))
        )
        .catch((error) => this.contentBrowserFacade.displayError(error));

      this.filterData.dataSource.push(manufacturersDropdownFilter);
    }
    const productSeriesDropdownFilter = new DropdownFilter();
    productSeriesDropdownFilter.filterType = FilterType.SearchDropdown;
    productSeriesDropdownFilter.label = 'Product Series';

    const diametersDropdownFilter = new DropdownFilter();
    diametersDropdownFilter.filterType = FilterType.SearchDropdown;
    diametersDropdownFilter.label = 'Diameters';

    this.dataService
      .getAllProductSeries(this.filterProperties)
      .pipe(first())
      .subscribe(
        (data) =>
          (productSeriesDropdownFilter.data = [...new Set(data)].map(
            (item: any) => new DropdownFilterItem(Guid.create().toString(), item)
          )),
        (error) => this.contentBrowserFacade.displayError(error)
      );

    this.dataService
      .getAllDiameters(this.filterProperties)
      .pipe(first())
      .subscribe(
        (data) =>
          (diametersDropdownFilter.data = [...new Set(data)].map(
            (item: any) => new DropdownFilterItem(Guid.create().toString(), item)
          )),
        (error) => this.contentBrowserFacade.displayError(error)
      );
    this.filterData.dataSource.push(productSeriesDropdownFilter);
    this.filterData.dataSource.push(diametersDropdownFilter);
    this.filterData = { ...this.filterData };
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.currentError = error;
        this.disableUiInteractions();
      }
    });
  }

  private setFilters() {
    this.contentBrowserFacade.filterProperties$.subscribe((filters) => {
      this.filterProperties = filters;
      this.resetEntityList();
    });
  }

  private mapEntity(category: string) {
    switch (true) {
      case category.toLocaleUpperCase().includes('VALVE'):
        {
          this.showDetailProperties = mapper.valvesDetailsMap;
        }
        break;
      case category.toLocaleUpperCase().includes('PUMP'):
        {
          this.showDetailProperties = mapper.pumpsDetailsMap;
        }
        break;
      case category.toLocaleUpperCase().includes('FLANGE'):
        {
          this.showDetailProperties = mapper.flangeDetailsMap;
        }
        break;
    }
  }

  loadCallback = async (): Promise<ScrollBarResult> => {
    if (this.currentError) {
      return;
    }
    let result = null;
    await this.dataService
      .getPaginatedDataByFilters(this.filterProperties, this.currentIndex, this.pageSize)
      .then((res) => (result = res))
      .catch((error) => this.contentBrowserFacade.displayError(error));

    if (result === null) {
      return;
    }

    this.contentBrowserFacade.displayWarning(
      result.data && !result.data.length && this.currentIndex === 1 ? errorUtil.noDataWarning : undefined
    );

    this.currentIndex++;
    const entities = JSON.stringify(result.usedFilters) === JSON.stringify(this.filterProperties) ? result.data : null;

    return { entitiesResulted: entities, isNextPage: true };
  };

  selectEntity(entity: any) {
    this.product = entity;
    if (entity) {
      this.representationFiles = {
        trimbimUrl: entity.trimbimUrl ? entity.trimbimUrl : undefined,
        image: entity.image ? entity.image : undefined,
      };

      this.mapEntity(entity.product.type);
    }

    this.contentBrowserFacade.changeSelectedEntity(this.product);
  }

  disableUiInteractions() {
    this.resetEntityList();
  }

  resetEntityList() {
    this.currentIndex = 1;
    this.product = undefined;
    this.resetEntityListSubject.next();
  }

  updateFilters(event: { selection: any | any[]; filter: any }) {
    const selection = !event.selection
      ? undefined
      : Array.isArray(event.selection)
      ? event.selection.map((item) => item.name)
      : event.selection.name;
    const filter = event.filter;
    switch (true) {
      case this.filterData.dataSource.find((item) => item.label === 'Manufacturers') === filter:
        {
          this.contentBrowserFacade.updateManufacturers(selection);
        }
        break;
      case this.filterData.dataSource.find((item) => item.label === 'Product Series') === filter:
        {
          this.contentBrowserFacade.updateProductSeries(selection);
        }
        break;
      case this.filterData.dataSource.find((item) => item.label === 'Diameters') === filter:
        {
          this.contentBrowserFacade.updateDiameter(selection);
        }
        break;
    }
  }
}
