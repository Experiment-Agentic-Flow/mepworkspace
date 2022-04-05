/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, OnInit, PipeTransform } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { ScrollBarResult } from '@hcworkspace/teklamep/shared/entity-list';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { Subject } from 'rxjs';
import {
  ContentbrowserPropertiesPipe,
  ContentDataService,
  stabiContributorName,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { first } from 'rxjs/operators';
import { CbDropdownFilter, CbSliderFilter } from '../models/content-browser-filters';
import { FilterManager } from './filter-manager';
import { ICategoryMapper } from './categories/category-mapper-interface';
import { ValveMapper } from './categories/valve-mapper';
import { PumpMapper } from './categories/pump-mapper';
import { DefaultMapper } from './categories/default-mapper';
import { FloorFCUMapper } from './categories/floorFCU-mapper';
import { RadiatorMapper } from './categories/radiator-mapper';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ExpansionTankMapper } from './categories/expansion-tank-mapper';
import { HeatExchangerMapper } from './categories/heat-exchanger-mapper';
import { AccessoriesMapper } from './categories/accessories-mapper';
import { AirCurtainMapper } from './categories/air-curtain-mapper';
import { ManifoldMapper } from './categories/manifold-mapper';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  representationFiles: { trimbimUrl: string; image: string } = { image: undefined, trimbimUrl: undefined };
  showDetailProperties: DetailProperty[] = [];
  showListProperties: DetailProperty[] = [];

  contentbrowserPropertiesPipe: PipeTransform;
  resetEntityListSubject = new Subject<any>();
  viewCreationEmitter = new EventEmitter();
  filterData = new FilterData();
  filterManager: FilterManager;
  filterProperties: FilterProperties;
  disabledFilters = false;
  currentIndex = 1;
  pageSize = 11;

  product: any = undefined;
  editProduct: any;
  firstTimeEdit = false;

  currentError: any;

  constructor(
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly contentBrowserFacade: ContentBrowserFacade,
    private readonly dataService: ContentDataService,
    private readonly aptrinsicService: AptrinsicService
  ) {
    this.contentbrowserPropertiesPipe = new ContentbrowserPropertiesPipe(dataService);
  }

  ngOnInit() {
    ContentDataService.components.haveloaded = false;
    this.setError();
    this.setFilterProperties();
    this.initializeFilters();
    this.setViewCreationEmitter();
    if (UserConfig.TrimbleIdForEdit) {
      this.contentBrowserFacade.editEntity$.pipe(first((item) => item.componentId)).subscribe((editEntity) => {
        this.firstTimeEdit = true;
        this.editProduct = editEntity;
        const stabiContributors = this.dataService.getComponentContributors(editEntity, stabiContributorName);
        const fileIds = stabiContributors.files.map((item) => item.fileId);
        if (fileIds.length) {
          this.dataService
            .getComponentFiles(fileIds)
            .pipe(first())
            .subscribe((file) => this.dataService.setImageAndTrimbim(file, this.editProduct));
        }
      });
      UserConfig.resetEditTrimbleId();
    }
  }

  initializeFilters() {
    if (!this.filterProperties) {
      return;
    }
    this.filterManager = new FilterManager(
      this.filterData,
      this.dataService,
      this.filterProperties,
      this.contentBrowserFacade
    );

    const categoryMapper = this.createCategoryMapper();
    categoryMapper.createCategoryFilters();
    this.showListProperties = categoryMapper.getListMap();
    this.showDetailProperties = categoryMapper.getDetailsMap();

    this.filterData = { ...this.filterData };

    this.contentBrowserFacade.createView(this.filterProperties);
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

  /**
   * set view creation emitter
   */
  private setViewCreationEmitter() {
    this.contentBrowserFacade.isViewCreated$.subscribe((result) => {
      if (result) {
        this.viewCreationEmitter.complete();
      }
    });
  }

  private setFilterProperties() {
    this.contentBrowserFacade.filterProperties$.subscribe((filters) => {
      this.filterProperties = filters;
      this.resetEntityList();
    });
  }

  private createCategoryMapper(): ICategoryMapper {
    const productType = this.filterProperties.productType.toLocaleUpperCase();

    switch (true) {
      case productType.includes('VALVE'): {
        return new ValveMapper(this.filterManager);
      }
      case productType.includes('PUMP'): {
        return new PumpMapper(this.filterManager);
      }
      case productType.includes('FLOOR FCU'): {
        return new FloorFCUMapper(this.filterManager);
      }
      case productType.includes('RADIATOR'): {
        return new RadiatorMapper(this.filterManager);
      }
      case productType.includes('EXPANSION TANK'): {
        return new ExpansionTankMapper(this.filterManager);
      }
      case productType.includes('HEAT EXCHANGER'): {
        return new HeatExchangerMapper(this.filterManager);
      }
      case productType.includes('FILTER - DRIER'):
      case productType.includes('FLOW METER'):
      case productType.includes('METER IN PIPE'): {
        return new AccessoriesMapper(this.filterManager);
      }
      case productType.includes('MANIFOLD'): {
        return new ManifoldMapper(this.filterManager);
      }
      case productType.includes('AIR CURTAIN'): {
        return new AirCurtainMapper(this.filterManager);
      }
      default:
        return new DefaultMapper(this.filterManager);
    }
  }

  loadCallback = async (): Promise<ScrollBarResult> => {
    if (this.currentError) {
      return;
    }
    let result = null;
    await this.viewCreationEmitter.toPromise();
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
    let entities = JSON.stringify(result.usedFilters) === JSON.stringify(this.filterProperties) ? result.data : null;

    if (this.firstTimeEdit) {
      entities = entities.filter((entity) => entity.componentId !== this.editProduct.componentId);
      entities =
        entities.length === this.pageSize ? [this.editProduct, ...entities.slice(1)] : [this.editProduct, ...entities];
    }

    return { entitiesResulted: entities, isNextPage: true };
  };

  selectEntity(entity: any) {
    this.product = entity;
    if (entity) {
      this.firstTimeEdit = false;
      if (entity.image || entity.trimbimUrl) {
        this.representationFiles = {
          trimbimUrl: entity.trimbimUrl ? entity.trimbimUrl : undefined,
          image: entity.image ? entity.image : undefined,
        };
      } else {
        const stabiContributors = this.dataService.getComponentContributors(this.product, stabiContributorName);
        const fileIds = stabiContributors.files.map((item) => item.fileId);
        if (fileIds.length) {
          this.dataService
            .getComponentFiles(fileIds)
            .pipe(first())
            .subscribe((file) => {
              if (file.items && fileIds.includes(file.items[0].identifier)) {
                this.dataService.setImageAndTrimbim(file, this.product);
                this.representationFiles = {
                  trimbimUrl: this.product.trimbimUrl,
                  image: this.product.image,
                };
              }
            });
        } else {
          this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.noGeometryItemSelected, {});
        }
      }
    }

    this.contentBrowserFacade.changeSelectedEntity(this.product);
  }

  disableUiInteractions() {
    this.resetEntityList();
  }

  resetEntityList() {
    this.currentIndex = 1;
    this.product = undefined;
    this.contentBrowserFacade.changeSelectedEntity(this.product);
    this.resetEntityListSubject.next();
  }

  updateFilters(event: { selection: any | any[]; filter: CbDropdownFilter | CbSliderFilter }) {
    const filter = event.filter;
    if (!filter) {
      return;
    }

    const selectedValue = !event.selection
      ? undefined
      : Array.isArray(event.selection)
      ? filter instanceof CbSliderFilter
        ? event.selection
        : event.selection.map((item) => item.originalName)
      : event.selection.originalName;

    this.trackFilters(selectedValue, filter);

    const updated = this.filterManager.tryUpdateMainFilters(
      this.filterProperties,
      filter.propertyPath.path,
      selectedValue
    );

    if (!updated) {
      this.filterProperties.additionalFilters.find(
        (additionalFilter) => additionalFilter.propertyPath.path === filter.propertyPath.path
      ).value = selectedValue;
    }

    if (ContentDataService.components.haveloaded) {
      this.filterManager.updateAvailableFilterData(selectedValue, filter);
    }
    this.contentBrowserFacade.updateFilters(this.filterProperties);
  }

  trackFilters(selection: string | string[], filter: CbDropdownFilter | CbSliderFilter) {
    this.aptrinsicService.aptrinsicTrack(
      !!selection ? AptrinsicConstants.selectFilter(filter.label) : AptrinsicConstants.deselectFilter(filter.label),
      {
        [AptrinsicConstants.filterType]: FilterType[filter.filterType],
        [AptrinsicConstants.selectedFilterValues]: selection,
      }
    );
  }

  resetFiltersTrack() {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.resetFilters, {});
  }

  switchToImageOr3dTrack(option: string) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.switchToImageOr3D(option), {});
  }
}
