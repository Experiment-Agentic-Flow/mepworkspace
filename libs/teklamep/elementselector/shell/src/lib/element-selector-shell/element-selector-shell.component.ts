/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESShellAction from './../+state/elementselector-shell.actions';
import * as util from '@hcworkspace/teklamep/elementselector/util';
import * as fromESState from '../+state/elementselector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { UNAUTHORIZED, FORBIDDEN } from 'http-status-codes';
import { SelectedItem } from '@hcworkspace/teklamep/elementselector/util';
import { AptrinsicService } from '@hcworkspace/teklamep/elementselector/gainsight';

@Component({
  selector: 'hcworkspace-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss']
})
export class ElementSelectorShellComponent implements OnInit {
  primaryButtonTextName: string;
  enablePrimaryButton = true;
  foundTrimbleId = '';
  serializedOutput = '';
  boundObjectName: string;
  trimbleIdSub: Subscription;
  selPropsSub: Subscription;
  numberOfColumns: number;
  currentError: string;
  parsedValue: string;
  isPipeSelector: boolean;
  selectedManufacturerName: string;
  selectedProductLineName: string;
  selectedProperties: SelectedItem[];

  readonly totalColumnsNumberRef = 4;
  readonly boundMethodNamePrimaryButton = 'getSelectionResult';
  readonly boundMethodNameSecondaryButton = 'closeWindow';
  readonly secondaryButtonTextName = 'cancel';

  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly storeError: Store<fromESState.ErrorState>,
    private readonly storeFilters: Store<fromESState.FiltersState>,
    private readonly storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly storeSelProps: Store<fromESState.SelectablePropertiesState>,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly storeSelectedItem: Store<fromESState.SelectedItemState>,
    private readonly storeEditComponent: Store<fromESState.EditComponentState>,
    private readonly aptrinsicService: AptrinsicService,
    private readonly identifyService: IdentifyService
  ) {}

  /**
   * on init
   */
  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.isPipeSelector = UserConfig.Category === UserConfig.PipesCategory;

    this.setDiscipline();
    this.setupGainsight();
    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setNumberOfPropertyColumns();
    this.setError();
    this.setSelectedItem();
    this.loadEditComponent();

    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
  }

  /**
   * Loads edit component
   */
  private loadEditComponent() {
    if (UserConfig.TrimbleIdForEdit) {
      this.storeEditComponent.dispatch(
        fromESShellAction.loadToBeEditedComponent({
          id: UserConfig.TrimbleIdForEdit
        })
      );
    } else {
      this.storeFilters.dispatch(fromESShellAction.initializeFilters({ editComponent: null }));
    }
  }

  /**
   * Sets the discipline with the one received from the user or with the default one
   */
  private setDiscipline() {
    if (util.disciplines && util.disciplines.length > 0) {
      const receivedDiscipline = util.disciplines.find((e) => e.id.toLocaleLowerCase() === UserConfig.Discipline);
      const currentDiscipline = receivedDiscipline ? receivedDiscipline : util.disciplines[0];
      this.storeFilters.dispatch(fromESShellAction.changeDiscipline({ newDiscipline: currentDiscipline.id }));
    }
  }

  /**
   * Sets the user details and
   */
  private setupGainsight() {
    this.userInfoStore.pipe(select(fromSharedState.getUserDetails)).subscribe(user => {
      this.identifyService.setupAptrinsic(user, IdentifyService.defaultESAccount);
    });
  }

  /**
   * Sets selected item
   */
  setSelectedItem() {
    this.storeSelectedItem.pipe(select(fromESState.getSelectedManufacturer)).subscribe(data => {
      this.selectedManufacturerName = data;
    });
    this.storeSelectedItem
      .pipe(select(fromESState.getSelectedProductline))
      .subscribe(data => (this.selectedProductLineName = data));
    this.storeSelectedItem
      .pipe(select(fromESState.getSelectedProperties))
      .subscribe(data => (this.selectedProperties = data));
  }

  /**
   * Sets trimble id
   */
  private setTrimbleId() {
    this.storeTrimbleId.pipe(select(fromESState.getTrimbleId)).subscribe(data => {
      this.foundTrimbleId = data;
      this.enablePrimaryButton = !!this.foundTrimbleId;
      this.parsedValue = JSON.stringify({
        trimble_id: this.foundTrimbleId
      });
    });
  }

  /**
   * Sets number of property columns
   */
  private setNumberOfPropertyColumns() {
    this.storeSelProps.pipe(select(fromESState.getSelectablePropertiesList)).subscribe(data => {
      this.numberOfColumns = data && data.selectablePropertiesHeader ? data.selectablePropertiesHeader.length + 1 : 0;
    });
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromESState.getError)).subscribe(error => {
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
        errorStatus === AptrinsicService.tagError404 ? AptrinsicService.tagWarning : AptrinsicService.tagError;
      this.sendErrorHandlingInfo(errorStatus, type);

      if (error.status !== UNAUTHORIZED && error.status !== FORBIDDEN) {
        return;
      }
      // if an authorization error occurs, the selector will emit the error, which will be handled by error handling service
      this.currentError = JSON.stringify(error);
      const boundObjectSetErrorMethod = 'setErrorCode';
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][boundObjectSetErrorMethod](errorStatus);
      }
    });

    this.storeError.pipe(select(fromESState.getWarning)).subscribe(warning => {
      // if a warning occurs, the selector will emit the warning, which will be handled by error handling service
      if (!!warning) {
        this.handlerService.toggleWarning(warning);
        this.sendErrorHandlingInfo(warning.name, AptrinsicService.tagWarning);
      }
    });
  }

  /**
   * Disable the UI interaction for the user (when an error occurs)
   */
  private disableUiInteraction() {
    this.storeTrimbleId.dispatch(fromESShellAction.foundTrimbleId({ trimbleId: null }));
    this.storeFilters.dispatch(fromESShellAction.changeFiltersDisabledStatus({ newValue: true }));
    this.productsStore.dispatch(
      fromESShellAction.showTreeViewLoadingScreen({ showTreeViewLoading: true, manufacturers: [], noContent: false })
    );
  }

  /**
   * set input name for primary button
   */
  private setPrimaryButtonText() {
    if (UserConfig.TrimbleIdForEdit) {
      this.primaryButtonTextName = 'edit';
    } else {
      if (this.isPipeSelector) {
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
      this.primaryButtonTextName === 'place' ? AptrinsicService.placeButton : AptrinsicService.editButton,
      {}
    );
    this.sendSelectedItemDataToGainsight();
  }

  /**
   * Method called on cancel button
   */
  secondaryButtonMethod() {
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.cancelButton, {});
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
      [AptrinsicService.selectedManufacturer]: this.selectedManufacturerName
    };
    gainsightParameters = {
      ...gainsightParameters,
      [AptrinsicService.selectedProductLine]: this.selectedProductLineName
    };
    this.selectedProperties.forEach(prop => {
      let propertyName = prop.property;
      propertyName = propertyName.charAt(0).toUpperCase() + propertyName.slice(1);
      gainsightParameters = {
        ...gainsightParameters,
        [propertyName]: prop.selectedValue.displayValue
      };
    });
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.selectedElement, gainsightParameters);
  }

  /**
   * Sends error handling info
   * @param info - information about error/warning
   * @param type - error or warning
   */
  private sendErrorHandlingInfo(info: string, type: string) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.tagErrorEvent, {
      [AptrinsicService.tagType]: type,
      [AptrinsicService.tagInfo]: info
    });
  }
}
