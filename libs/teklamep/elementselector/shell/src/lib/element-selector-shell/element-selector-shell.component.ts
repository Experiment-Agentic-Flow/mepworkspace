/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESShellAction from './../+state/elementselector-shell.actions';
import * as fromESState from '../+state/elementselector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { AptrinsicService, GainsightHelper, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { UNAUTHORIZED, FORBIDDEN } from 'http-status-codes';
import { SelectedItem, UtilsService } from '@hcworkspace/teklamep/elementselector/util';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { CacheService } from '@hcworkspace/teklamep/shared/cache-db';

@Component({
  selector: 'hcworkspace-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss'],
})
export class ElementSelectorShellComponent implements OnInit {
  primaryButtonTextName: string;
  enablePrimaryButton = true;
  consent = undefined;
  foundTrimbleId = '';
  serializedOutput = '';
  boundObjectName: string;
  trimbleIdSub: Subscription;
  selPropsSub: Subscription;
  numberOfColumns: number;
  currentError: string;
  parsedValue: string;
  isFlowpathSelector: boolean;
  selectedManufacturerName: string;
  selectedProductLineName: string;
  selectedDiscipline: string;
  selectedProperties: SelectedItem[];
  private gainsightKey: string;

  readonly totalColumnsNumberRef = 4;
  readonly boundMethodNamePrimaryButton = 'getSelectionResult';
  readonly boundMethodNameSecondaryButton = 'closeWindow';
  readonly secondaryButtonTextName = 'cancel';

  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly storeError: Store<fromSharedState.ErrorState>,
    private readonly storeFilters: Store<fromESState.FiltersState>,
    private readonly storeSelProps: Store<fromESState.SelectablePropertiesState>,
    private readonly storeSelectedItem: Store<fromESState.SelectedItemState>,
    private readonly storeEditComponent: Store<fromESState.EditComponentState>,
    private readonly aptrinsicService: AptrinsicService,
    private readonly gainsightHelper: GainsightHelper,
    private readonly cacheService: CacheService,
    private readonly utilsService: UtilsService,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.gainsightKey = gainsightKey;
  }

  /**
   * on init
   */
  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.isFlowpathSelector = OpenMode.ForFlowpaths === UserConfig.OpenMode;

    if (UserConfig.ClearCache) {
      this.cacheService.clearCache();
    }

    this.setupDataSharing();
    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setNumberOfPropertyColumns();
    this.setError();
    this.setSelectedItem();
    this.initialize();
    this.setDiscipline();        
  }


  initializeWhenIsUnhide(){
    this.isFlowpathSelector = OpenMode.ForFlowpaths === UserConfig.OpenMode;

    if (UserConfig.ClearCache) {
      this.cacheService.clearCache();
    }
    this.setPrimaryButtonText();
    this.initialize();
}

clickRec() {
  //These inputs are for fitting ES

   (UserConfig as any).openMode = 'forflowpaths';
   (UserConfig as any).discipline = 'Sheet metal';
   (UserConfig as any).shape = 'Rectangular';
   (UserConfig as any).isShapeGiven = true;
   (UserConfig as any).isDisciplineGiven = true;  
   (UserConfig as any).editTrimbleId = undefined;
   (UserConfig as any).isEditMode = false;
   (UserConfig as any).commonProperties = undefined;

this.initializeWhenIsUnhide();
}


  clickFitting() {
    //These inputs are for fitting ES
     (UserConfig as any).openMode = 'forfittings';
     (UserConfig as any).discipline = 'sheet metal';
     (UserConfig as any).shape = 'Rectangular';
     (UserConfig as any).isShapeGiven = true;
     (UserConfig as any).isDisciplineGiven = true;  
     
   (UserConfig as any).editTrimbleId = undefined;
   (UserConfig as any).isEditMode = false;
   (UserConfig as any).commonProperties = undefined;

  this.initializeWhenIsUnhide();
  }

  clickEdit(){
    //These inputs are for edit mode 
    (UserConfig as any).openMode = 'forflowpaths';
    
    (UserConfig as any).discipline = 'Piping';
    
    (UserConfig as any).isDisciplineGiven = true;
    (UserConfig as any).shape = "Round";
    (UserConfig as any).isShapeGiven = true;
    (UserConfig as any).editTrimbleId = 'bb78e6f7-ef9b-4fd4-94c3-90f16b280a22';
    (UserConfig as any).isEditMode = true;
    
   (UserConfig as any).commonProperties = undefined;
    this.initializeWhenIsUnhide();
  }

  clickBC(){
    // These inputs are for  common properties
    
    const testRecord: Record<string, string> = {
      shape:"Round",
      manufacturerName: 'Trimble Generic',
      productLine: 'Steel',
    };
    (UserConfig as any).openMode = 'forflowpaths';
    (UserConfig as any).commonProperties = testRecord;
    (UserConfig as any).discipline = 'Piping';
    (UserConfig as any).isDisciplineGiven = true;
    
   (UserConfig as any).editTrimbleId = undefined;
   (UserConfig as any).isEditMode = false;
    this.initializeWhenIsUnhide();
  }
  /**
   * Loads edit component
   */
  private initialize() {
    if (UserConfig.TrimbleIdForEdit) {
      this.storeEditComponent.dispatch(
        fromESShellAction.loadToBeEditedComponent({
          id: UserConfig.TrimbleIdForEdit,
        })
      );
    } else if (UserConfig.CommonProperties && Object.keys(UserConfig.CommonProperties).length) {
      this.storeEditComponent.dispatch(
        fromESShellAction.loadCommonProperties({ commonProperties: UserConfig.CommonProperties })
      );
    } else {
      this.storeFilters.dispatch(fromESShellAction.initializeFilters({ editComponent: null, commonProperties: null }));
    }
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    this.gainsightHelper.consent.subscribe((userConsent) => (this.consent = userConsent));
    this.gainsightHelper.setupDataSharing(
      this.gainsightKey,
      IdentifyService.defaultESAccount,
      UserConfig.Consent,
      this.boundObjectName
    );
  }

  /**
   * Sets discipline and fitting
   */
  setDiscipline() {
    this.storeFilters.pipe(select(fromESState.getDiscipline)).subscribe((data) => {
      this.selectedDiscipline = data.discipline;
    });
  }

  /**
   * Sets selected item
   */
  setSelectedItem() {
    this.storeSelectedItem.pipe(select(fromESState.getSelectedManufacturer)).subscribe((data) => {
      this.selectedManufacturerName = data;
    });
    this.storeSelectedItem
      .pipe(select(fromESState.getSelectedProductline))
      .subscribe((data) => (this.selectedProductLineName = data));
    this.storeSelectedItem.pipe(select(fromESState.getSelectedProperties)).subscribe((data) => {
      this.selectedProperties = data;
    });
  }

  /**
   * Sets trimble id
   */
  private setTrimbleId() {
    this.storeSelectedItem.pipe(select(fromESState.getTrimbleId)).subscribe((data) => {
      this.foundTrimbleId = data;
      this.enablePrimaryButton = !!this.foundTrimbleId;
      const openingValuesKeys = this.utilsService.getUnspecifiedOpeningValuesKeys();
      const connectionTypes = this.utilsService.getUnspecifiedPlsConnectionTypes();
      const categoryData = this.utilsService
        .getUnspecifiedPlsCategoryData()
        .find(
          (item) =>
            item['type'] ===
            this.selectedProperties.find((selectedItem) => selectedItem.property === 'type').selectedValue.value
        );
      const parsingObject = {
        ...connectionTypes,
        ...categoryData,
        isGenericElement: this.utilsService.getIsElementGeneric(),
        category: this.utilsService.getStabiCategory(),
        discipline: this.selectedDiscipline,
      };
      this.selectedProperties?.forEach((prop) => {
        parsingObject[prop.property] = prop.selectedValue.value;
        const openingValue = openingValuesKeys.find((value) => prop.property.includes(value));
        if (openingValue) {
          parsingObject[openingValue] = prop.selectedValue.sortingValue;
        }
      });
      this.parsedValue = JSON.stringify({
        // eslint-disable-next-line
        trimble_id: this.foundTrimbleId,
        // eslint-disable-next-line
        additional_properties: parsingObject,
      });
    });
  }

  /**
   * Sets number of property columns
   */
  private setNumberOfPropertyColumns() {
    this.storeSelProps.pipe(select(fromESState.getSelectablePropertiesList)).subscribe((data) => {
      this.numberOfColumns = data && data.selectablePropertiesHeader ? data.selectablePropertiesHeader.length + 1 : 0;
    });
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (!error) {
        return;
      }

      this.handlerService.handleError(error);

      this.disableUiInteraction();

      if (!error.status) {
        return;
      }

      // We should trigger error even if the error status is unauthorized or forbidden
      const errorStatus: string = error.status.toString();
      const type: string =
        errorStatus === AptrinsicConstants.tagError404 ? AptrinsicConstants.tagWarning : AptrinsicConstants.tagError;
      this.sendErrorHandlingInfo(errorStatus, type);

      if (error.status !== UNAUTHORIZED && error.status !== FORBIDDEN) {
        return;
      }
      // if an authorization error occurs, the selector will emitt the error, which will be handled by error handling service
      this.currentError = JSON.stringify(error);
      const boundObjectSetErrorMethod = 'setErrorCode';
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][boundObjectSetErrorMethod](errorStatus);
      }
    });

    this.storeError.pipe(select(fromSharedState.getWarning)).subscribe((warning) => {
      // if a warning occurs, the selector will emit the warning, which will be handled by error handling service
      if (!!warning) {
        if (window['newrelic']) {
          const additionalParameters = this.getAdditionalParametersForNewRelic();
          window['newrelic'].noticeError(warning, additionalParameters);
        }
        this.handlerService.toggleWarning(warning);
        this.sendErrorHandlingInfo(warning.name, AptrinsicConstants.tagWarning);
      }
    });
  }

  private getAdditionalParametersForNewRelic() {
    let additionalParameters: any = UserConfig.TrimbleIdForEdit
      ? { errorType: 'warning', issuedId: UserConfig.TrimbleIdForEdit }
      : { errorType: 'warning' };

    if (this.selectedManufacturerName) {
      additionalParameters = { ...additionalParameters, manufacturer: this.selectedManufacturerName };
    }
    if (this.selectedProductLineName) {
      additionalParameters = { ...additionalParameters, productLine: this.selectedProductLineName };
    }
    if (this.selectedProperties.length) {
      this.selectedProperties.forEach((selectedProperty) => {
        additionalParameters[selectedProperty.property] = selectedProperty.selectedValue.value;
      });
    }

    return additionalParameters;
  }

  /**
   * Disable the UI interaction for the user (when an error occurs)
   */
  private disableUiInteraction() {
    this.storeSelectedItem.dispatch(fromESShellAction.foundTrimbleId({ trimbleId: null }));
    this.storeFilters.dispatch(fromESShellAction.changeFiltersDisabledStatus({ newValue: true }));
    this.productsStore.dispatch(
      fromESShellAction.showTreeViewLoadingScreen({ showTreeViewLoading: true, manufacturers: [], noContent: false })
    );
  }

  /**
   * set input name for primary button
   */
  private setPrimaryButtonText() {
    if (UserConfig.IsEditMode) {
      this.primaryButtonTextName = 'edit';
    } else {
      if (this.isFlowpathSelector) {
        this.primaryButtonTextName = 'draw';
      } else {
        this.primaryButtonTextName = 'place';
      }
    }
  }

  /**
   * Method called on place/edit button
   */
  primaryButtonMethod() {
    this.aptrinsicService.aptrinsicTrack(
      this.primaryButtonTextName === 'place' ? AptrinsicConstants.placeButton : AptrinsicConstants.editButton,
      {}
    );
    this.sendSelectedItemDataToGainsight();
  }

  /**
   * Method called on cancel button
   */
  secondaryButtonMethod() {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.cancelButton, {});
    if (this.enablePrimaryButton) {
      this.sendSelectedItemDataToGainsight();
    }
  }

  /**
   * Sends selected item data to gainsight
   */
  private sendSelectedItemDataToGainsight() {
    let gainsightParameters;
    gainsightParameters = {
      [AptrinsicConstants.selectedManufacturer]: this.selectedManufacturerName,
    };
    gainsightParameters = {
      ...gainsightParameters,
      [AptrinsicConstants.selectedProductLine]: this.selectedProductLineName,
    };
    this.selectedProperties.forEach((prop) => {
      let propertyName = prop.property;
      propertyName = propertyName.charAt(0).toUpperCase() + propertyName.slice(1);
      gainsightParameters = {
        ...gainsightParameters,
        [propertyName]: prop.selectedValue.displayValue,
      };
    });
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectedElement, gainsightParameters);
  }

  /**
   * Sends error handling info
   *
   * @param info - information about error/warning
   * @param type - error or warning
   */
  private sendErrorHandlingInfo(info: string, type: string) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.tagErrorEvent, {
      [AptrinsicConstants.tagType]: type,
      [AptrinsicConstants.tagInfo]: info,
    });
  }
}
