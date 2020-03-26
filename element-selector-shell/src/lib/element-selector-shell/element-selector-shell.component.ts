/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESShellAction from './../+state/es-shell.actions';

import * as fromESState from '../+state/es-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  IdentifyService,
  GainsightAccount,
  GainsightUser
} from '@contentselectorworkspacenew/shared/gainsight';
import { UNAUTHORIZED, FORBIDDEN } from 'http-status-codes';
import { DxRecurrenceEditorComponent } from 'devextreme-angular';

@Component({
  selector: 'app-element-selector-shell',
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

  readonly totalColumnsNumberRef = 4;
  readonly boundMethodNamePrimaryButton = 'getSelectionResult';
  readonly boundMethodNameSecondaryButton = 'closeWindow';
  readonly secondaryButtonTextName = 'cancel';

  constructor(
    private readonly handlerService: ErrorHandlerService,
    private readonly storeError: Store<fromESState.ErrorState>,
    private readonly storeFilters: Store<fromESState.FiltersState>,
    private readonly storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly storeSelProps: Store<
      fromESState.SelectablePropertiesState
    >,
    private readonly storeEditComponent: Store<fromESState.EditComponentState>,
    private readonly identifyService: IdentifyService
  ) {}

  /**
   * on init
   */
  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.isPipeSelector = UserConfig.Category === UserConfig.PipesCategory;

    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setNumberOfPropertyColumns();
    this.setError();
    this.loadEditComponent();

    // Default user
    const userFields: GainsightUser = {
      // Required for logged in app users
      id: 'unique-user-id',
      email: 'userEmail@address.com',
      firstName: 'John',
      lastName: 'Smith',
      // unix time in ms
      signUpDate: 1522697426479
    };

    // Default account
    const accountFields: GainsightAccount = {
      id: 'ES', // Required
      name: 'Element Selector',
      Program: 'Platinum' // flat custom attributes
    };

    this.identifyService.setupAptrinsic(userFields, accountFields);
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
      this.storeFilters.dispatch(
        fromESShellAction.initializeFilters({ editComponent: null })
      );
    }
  }

  /**
   * Sets trimble id
   */
  private setTrimbleId() {
    this.storeTrimbleId
      .pipe(select(fromESState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data;
        this.enablePrimaryButton = !!this.foundTrimbleId;
        this.parsedValue = JSON.stringify({
          trimble_id: this.foundTrimbleId,
          error_code: this.currentError
        });
      });
  }

  /**
   * Sets number of property columns
   */
  private setNumberOfPropertyColumns() {
    this.storeSelProps
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.numberOfColumns =
          data && data.selectablePropertiesHeader
            ? data.selectablePropertiesHeader.length + 1
            : 0;
      });
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromESState.getError)).subscribe(error => {
      this.handlerService.handleError(error);
      if (!error || !error.status) {
        return;
      }
      if (error.status !== UNAUTHORIZED && error.status !== FORBIDDEN) {
        return;
      }
      // if an authorization error occurs, the selector will emit the error, which will be handled by error handling service
      this.currentError = JSON.stringify(error);
      this.parsedValue = JSON.stringify({
        trimble_id: this.foundTrimbleId,
        error_code: this.currentError
      });
      const boundObjectSetErrorMethod = 'setErrorCode';
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][boundObjectSetErrorMethod](
          this.currentError
        );
      }
    });

    this.storeError.pipe(select(fromESState.getWarning)).subscribe(warning => {
      // if a warning occurs, the selector will emit the warning, which will be handled by error handling service
      if (!!warning) {
        this.handlerService.toggleWarning(warning);
      }
    });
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
}
