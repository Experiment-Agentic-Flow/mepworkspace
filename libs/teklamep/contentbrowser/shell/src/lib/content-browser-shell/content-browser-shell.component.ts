/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store, select } from '@ngrx/store';
import {
  ContentBrowserConfig,
  DataTransformationType,
  RequestController,
  UserConfig,
} from '@hcworkspace/teklamep/shared/utils/user-config';
import { FORBIDDEN, UNAUTHORIZED } from 'http-status-codes';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { combineLatest, Observable, of } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { AptrinsicService, GainsightHelper, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { SearchFilter, Suggestion, SuggestionGroup } from '@hcworkspace/teklamep/shared/search-bar';
import { ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  ViewBodyFilter,
} from '@hcworkspace/teklamep/shared/content-service';
import { map } from 'rxjs/operators';
import { CacheService } from '@hcworkspace/teklamep/shared/cache-db';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ContentBrowserReceiveController } from '../content-browser-receive-controller';

@Component({
  selector: 'mep-content-browser-shell',
  templateUrl: './content-browser-shell.component.html',
  styleUrls: ['./content-browser-shell.component.scss'],
})
export class ContentBrowserShellComponent implements OnInit {
  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    if (!this.alreadyClosed) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByXButton, {});
    }
  }

  showSearchBar: boolean;
  gridAreaSearchBar = "'search-bar''navbar''router''app-buttons'";
  gridArea = "'navbar''router''app-buttons'";
  searchFilters: SearchFilter[] = [
    {
      filterProperty: PropertyConstants.TradeDisciplines,
      items: ['Sheet Metal', 'Piping'],
      placeholder: 'All Disciplines',
    },
  ];
  groups = [
    {
      path: ComponentPropertyPathConstants.ManufacturerNamePath,
      callFunction: (manufacturer: string) => this.contentBrowserFacade.LoadPreselectedManufacturer(manufacturer),
      groupName: 'Manufacturers',
    },
    {
      path: ComponentPropertyPathConstants.ProductTypePath,
      callFunction: (productType: string) => this.contentBrowserFacade.LoadPreselectedProductType(productType),
      groupName: 'Product Type',
    },
    {
      path: ComponentPropertyPathConstants.ComponentGroupPath,
      callFunction: (componentGroup: string) => this.contentBrowserFacade.LoadPreselectedComponentGroup(componentGroup),
      groupName: 'Component Group',
    },
  ];
  primaryButtonTextName = 'place';
  boundObjectName: string;
  parsedValue: string;
  trimbleIdForEdit: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  isPrimaryButtonEnabled = false;
  navbarDisabled:boolean = false;
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];
  alreadyClosed = false;
  consent = undefined;
  private gainsightKey: string;
  private selectedItem: any;
  private currentWarning: { name: string; type: string };
  private filterProperties: FilterProperties;

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly aptrinsicService: AptrinsicService,
    private readonly gainsightHelper: GainsightHelper,
    private readonly cacheService: CacheService,
    private readonly dataService: ContentDataService,
    private readonly receiveMessageService: ReceiveMessageHandler,
    private readonly requestController: RequestController,
    private router: Router,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.receiveMessageService.registerController(new ContentBrowserReceiveController(contentBrowserFacade, this.initwhenLayoutChange, router));
    this.gainsightKey = gainsightKey;
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([_, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter.id);
      this.breadCrumbs = selectedFilterCategories.map((filter) => ({ name: filter.filterHeading }));
    });
  }


  initwhenLayoutChange(){
    if (UserConfig.ClearCache) {
      this.cacheService.clearCache();
    }
    if (
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.featureFlags[UserConfig.showSearchBar] ||
      UserConfig.FeatureFlags[UserConfig.showSearchBar]
    ) {
      this.showSearchBar = true;
    }
   
    if (UserConfig.getPortalConfig<ContentBrowserConfig>()?.preselectedProductType ||
      UserConfig.PreselectedProductType
    ) {
      this.navbarDisabled = true;
    }else{
      alert(this.navbarDisabled)
      this.router.navigate(['/selector']).then(() => {
        this.navbarDisabled = false;
      });
 
  }
    if (UserConfig.getPortalConfig<ContentBrowserConfig>()?.isEditMode || UserConfig.IsEditMode) {
      this.primaryButtonTextName = 'edit';
    }
    this.trimbleIdForEdit =
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.trimbleIdForEdit ?? UserConfig.TrimbleIdForEdit;

      alert(this.navbarDisabled)
  }
  
  
  ngOnInit(): void {
    const url = new URL(window.location.href);
    UserConfig.setCommunicationConfig<ContentBrowserConfig>(url, {
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
      isEditMode: DataTransformationType.Default,
      preselectedComponentGroup: DataTransformationType.Default,
      preselectedProductType: DataTransformationType.Default,
      trimbleIdForEdit: DataTransformationType.Default,
    });

    if (!UserConfig.BasePortalConfig?.accessToken) {
      this.boundObjectName = UserConfig.setBoundObject(url);
    }
    if (UserConfig.ClearCache) {
      this.cacheService.clearCache();
    }
    this.setupDataSharing();
    this.setError();
    this.setSelectedItem();
    this.setFilterProperties();
    if (
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.featureFlags[UserConfig.showSearchBar] ||
      UserConfig.FeatureFlags[UserConfig.showSearchBar]
    ) {
      this.showSearchBar = true;
    }
   
    if (UserConfig.getPortalConfig<ContentBrowserConfig>()?.preselectedProductType ||
      UserConfig.PreselectedProductType
    ) {
      this.navbarDisabled = true;
      alert("here")
    }else{
      this.navbarDisabled = false;
    }
    if (UserConfig.getPortalConfig<ContentBrowserConfig>()?.isEditMode || UserConfig.IsEditMode) {
      this.primaryButtonTextName = 'edit';
    }

    this.trimbleIdForEdit =
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.trimbleIdForEdit ?? UserConfig.TrimbleIdForEdit;
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    const consent = UserConfig.getPortalConfig<ContentBrowserConfig>()?.consent ?? UserConfig.Consent;
    this.gainsightHelper.consent.subscribe((userConsent) => (this.consent = userConsent));
    this.gainsightHelper.setupDataSharing(
      this.gainsightKey,
      IdentifyService.defaultCBAccount,
      consent,
      this.boundObjectName
    );
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (!error) {
        return;
      }

      this.handlerService.handleError(error);

      //this.isPrimaryButtonEnabled = false;
     // this.navbarDisabled = true;

      if (!error.status) {
        return;
      }

      // We should trigger error even if the error status is unauthorized or forbidden
      const errorStatus = error.status.toString();

      if (error.status !== UNAUTHORIZED && error.status !== FORBIDDEN) {
        return;
      }
      // if an authorization error occurs, the selector will emit the error, which will be handled by error handling service
      const boundObjectSetErrorMethod = 'setErrorCode';
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][boundObjectSetErrorMethod](errorStatus);
      }
    });

    this.errorStore.pipe(select(fromSharedState.getWarning)).subscribe((warning) => {
      // if a warning occurs, the selector will emit the warning, which will be handled by error handling service
      if (!!warning) {
        const additionalParameters = this.getAdditionalParametersForNewRelic();
        window['newrelic']?.noticeError(warning, additionalParameters);
        this.handlerService.toggleWarning(warning);
      } else if (!!this.currentWarning) {
        this.handlerService.toggleWarning(this.currentWarning, true);
      }
      this.currentWarning = warning;
    });
  }

  /**
   * Sets error
   */
  private setFilterProperties() {
    this.contentBrowserFacade.filterProperties$.subscribe((properties) => (this.filterProperties = properties));
  }

  selectionIndexChanged(index: number) {
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.router.navigate(['/selector']).then(() => {
      this.contentBrowserFacade.updateSelectedFilters(selectedIds);
      this.contentBrowserFacade.changeSelectedEntity({});
      this.contentBrowserFacade.resetEditEntity();
    });
  }

  private getAdditionalParametersForNewRelic() {
    let additionalParameters: any = this.trimbleIdForEdit
      ? { errorType: 'warning', issuedId: this.trimbleIdForEdit }
      : { errorType: 'warning' };

    if (this.filterProperties) {
      if (this.filterProperties.manufacturers.length) {
        additionalParameters = { ...additionalParameters, manufacturer: this.filterProperties.manufacturers.join() };
      }
      if (this.filterProperties.discipline) {
        additionalParameters = { ...additionalParameters, discipline: this.filterProperties.discipline };
      }
      if (this.filterProperties.componentGroup) {
        additionalParameters = { ...additionalParameters, componentGroup: this.filterProperties.componentGroup };
      }
      if (this.filterProperties.productType) {
        additionalParameters = { ...additionalParameters, productType: this.filterProperties.productType };
      }
      const additionalFiltersWithValue = this.filterProperties.additionalFilters.filter((item) => item.hasValue());
      additionalFiltersWithValue.forEach((item) => {
        additionalParameters[item.name] = Array.isArray(item.value) ? item.value.join() : item.value;
      });
    }
    return additionalParameters;
  }

  private setSelectedItem() {
    this.contentBrowserFacade.selectedEntity$.subscribe((selectedEntity) => {
      this.selectedItem = selectedEntity;
      this.isPrimaryButtonEnabled =
        this.selectedItem &&
          Object.keys(this.selectedItem).length !== 0 &&
          !this.selectedItem.displayText &&
          this.selectedItem.componentId !== this.trimbleIdForEdit
          ? true
          : false;

      if (!this.isPrimaryButtonEnabled) {
        return;
      }
      if (window.parent !== window.self && this.selectedItem !== null && window[this.boundObjectName] === undefined) {
        this.parsedValue = JSON.stringify({
          trimble_id: this.selectedItem.componentId,
          trimbim_url: this.selectedItem.trimbimUrl,
        });
      } else {
        this.parsedValue = JSON.stringify({
          trimble_id: this.selectedItem.componentId,
        });
      }
    });
  }

  search = (searchValue: string, searchItems: SearchFilter[]): Observable<SuggestionGroup[]> => {
    searchValue = searchValue.toLocaleLowerCase();
    let bodyFilters: ViewBodyFilter[] = [];
    searchItems.forEach((searchItem) => {
      if (searchItem.selectedValue) {
        bodyFilters.push({ property: searchItem.filterProperty, values: [searchItem.selectedValue] });
      }
    });

    return this.dataService.getAllSearchComponents(searchValue, bodyFilters).pipe(
      map((result) => {
        let suggestions: SuggestionGroup[] = [];
        this.groups.forEach((group) => {
          const suggestionsList: Suggestion[] = [];
          result.forEach((component) => {
            const value = this.dataService.getProperty(component, group.path);
            const alreadyAddedSuggestion = suggestionsList.find((item) => item.value === value);
            if (value.toLocaleLowerCase().includes(searchValue) && !alreadyAddedSuggestion) {
              suggestionsList.push({ value: value });
            }
          });
          if (suggestionsList.length) {
            suggestions.push({
              groupName: group.groupName,
              callFunction: group.callFunction,
              values: suggestionsList,
            });
          }
        });
        return suggestions;
      })
    );
  };

  selectSearchOption(event: { callFunction: (string: string) => void; value: string }) {
    event.callFunction(event.value);
  }

  closeWindow(): void {
    this.requestController.place(this.parsedValue);
    this.requestController.closeWindow();
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByCloseButton, {});
    this.alreadyClosed = true;
  }

  closeWindowByPlacing(): void {
    this.requestController.place(this.parsedValue);
    this.requestController.closeWindow();
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByPlaceButton, {});
    this.alreadyClosed = true;
  }
}
