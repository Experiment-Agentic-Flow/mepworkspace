/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/productselector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromPSShellAction from '../+state/productselector-shell.actions';
import { IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicService } from '@hcworkspace/teklamep/productselector/gainsight';
import { UNAUTHORIZED, FORBIDDEN } from 'http-status-codes';
import { Product } from '@hcworkspace/teklamep/productselector/util';
import { ProductListComponent } from '../product-list/product-list.component';

@Component({
  selector: 'hcworkspace-product-selector-shell',
  templateUrl: './product-selector-shell.component.html',
  styleUrls: ['./product-selector-shell.component.scss']
})
export class ProductSelectorShellComponent implements OnInit {
  primaryButtonTextName = 'place';
  secondaryButtonTextName = 'cancel';
  enablePrimaryButton = true;
  foundTrimbleId = '';
  serializedOutput = '';
  boundObjectName: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  parsedValue: string;

  private currentError: string;
  private selectedItem: Product;

  constructor(
    private readonly handlerService: ErrorHandlerService,
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>,
    private readonly storeError: Store<fromPSState.ErrorState>,
    private readonly productStore: Store<fromPSState.ProductsState>,
    private readonly filterStore: Store<fromPSState.FiltersState>,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly identifyService: IdentifyService,
    private readonly aptrinsicService: AptrinsicService
  ) {}

  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);

    this.setupGainsight();
    this.setSelectedItem();
    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setError();
    this.tryLoadEditProduct();

    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
  }

  /**
   * Primarys button click-used in shared buttons
   */
  primaryButtonClick() {
    this.aptrinsicService.aptrinsicTrack(
      this.primaryButtonTextName.toLowerCase() === AptrinsicService.tagPlaceButtonName
        ? AptrinsicService.tagPlaceButton
        : AptrinsicService.tagEditButton,
      {}
    );
    this.sendSelectedItemInfo();
    this.sendSelectedIndexInfo();
  }

  /**
   * Secondarys button click-used in shared buttons
   */
  secondaryButtonClick() {
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.tagCancelButton, {});
    if (this.enablePrimaryButton) {
      this.sendSelectedItemInfo();
      this.sendSelectedIndexInfo();
    }
  }

  /**
   * Send data to gainsight regarding the selected item proprties
   */
  private sendSelectedItemInfo() {
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.tagSelectedItem, {
      [AptrinsicService.tagCategory]: this.selectedItem.category,
      [AptrinsicService.tagDiameter1]: this.selectedItem.diameter1,
      [AptrinsicService.tagDiameter2]: this.selectedItem.diameter2,
      [AptrinsicService.tagManufacturer]: this.selectedItem.manufacturerName,
      [AptrinsicService.tagId]: this.selectedItem.id
    });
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

  /**
   * Send data to gainsight regarding the selected item index in page, and the page number
   */
  private sendSelectedIndexInfo() {
    const itemIndex = (this.selectedItem as any).index;
    let pageNumber = Math.trunc(itemIndex / ProductListComponent.pageSize);
    pageNumber++; // Cannot increment in initialization because you cannot increment a function
    this.aptrinsicService.aptrinsicTrack(AptrinsicService.tagScrollBarUsed, {
      [AptrinsicService.tagPageNumber]: pageNumber,
      [AptrinsicService.tagSelectedElementIndex]: itemIndex
    });
  }

  /**
   * Sets the user details and
   */
  private setupGainsight() {
    this.userInfoStore.pipe(select(fromSharedState.getUserDetails)).subscribe(user => {
      this.identifyService.setupAptrinsic(user, IdentifyService.defaultPSAccount);
    });
  }

  /**
   * Sets selected item
   */
  private setSelectedItem() {
    this.productStore.pipe(select(fromPSState.getSelectedProduct)).subscribe(selectedItem => {
      this.selectedItem = selectedItem;
    });
  }

  /**
   * Sets trimble id
   */
  private setTrimbleId() {
    this.storeTrimbleId.pipe(select(fromPSState.getTrimbleId)).subscribe(data => {
      this.foundTrimbleId = data;
      this.enablePrimaryButton = !!this.foundTrimbleId && this.foundTrimbleId !== UserConfig.TrimbleIdForEdit;

      if (window.parent !== window.self && this.selectedItem !== null && window[this.boundObjectName] === undefined) {
        this.parsedValue = JSON.stringify({
          trimble_id: this.foundTrimbleId,
          trimbim_url: this.selectedItem.trimbimUrl
        });
      } else {
        this.parsedValue = JSON.stringify({
          trimble_id: this.foundTrimbleId
        });
      }
    });
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromPSState.getError)).subscribe(error => {
      if (!error) {
        return;
      }

      this.handlerService.handleError(error);

      this.disableUiInteractions();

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

    this.storeError.pipe(select(fromPSState.getWarning)).subscribe(warning => {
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
  private disableUiInteractions() {
    this.productStore.dispatch(fromPSShellAction.selectProduct({ selectedProduct: null }));
    this.filterStore.dispatch(fromPSShellAction.changeFiltersDisabledStatus({ newValue: true }));
    this.productStore.dispatch(
      fromPSShellAction.showHideProductListLoadingScreen({ showProductListLoadingScreen: true })
    );
  }

  /**
   * set input name for primary button
   */
  private setPrimaryButtonText() {
    if (UserConfig.TrimbleIdForEdit) {
      this.primaryButtonTextName = 'edit';
    } else {
      this.primaryButtonTextName = 'place';
    }
  }
  /**
   * Try load edit product, else initialize filters
   */
  private tryLoadEditProduct() {
    if (UserConfig.TrimbleIdForEdit) {
      this.productStore.dispatch(
        fromPSShellAction.loadEditProduct({
          trimbleId: UserConfig.TrimbleIdForEdit
        })
      );
    } else {
      this.filterStore.dispatch(fromPSShellAction.initializeFilters());
    }
  }
}
