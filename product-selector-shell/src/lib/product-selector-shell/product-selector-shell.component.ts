/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'app-product-selector-shell',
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
  currentError: string;

  constructor(
    private readonly handlerService: ErrorHandlerService,
    private readonly dataAccessService: DataAccessMsdsService,
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>,
    private readonly storeError: Store<fromPSState.ErrorState>
  ) {}

  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);

    if (UserConfig.trimbleIdEditMode) {
      this.dataAccessService
        .getProductById(UserConfig.trimbleIdEditMode)
        .subscribe(product => {});
    }

    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setError();
  }

  /**
   * Sets trimble id
   */
  setTrimbleId() {
    this.storeTrimbleId
      .pipe(select(fromPSState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data;
        this.enablePrimaryButton = !!this.foundTrimbleId;
        this.parsedValue = JSON.stringify({
          trimble_id: this.foundTrimbleId,
          error_code: null
        });
      });
  }

  /**
   * Sets error
   */
  setError() {
    this.storeError.pipe(select(fromPSState.getError)).subscribe(data => {
      this.currentError = data ? JSON.stringify(data) : null;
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
      this.handlerService.handleError(data);
    });
  }

  /**
   * set input name for primary button
   */
  private setPrimaryButtonText() {
    if (UserConfig.trimbleIdEditMode) {
      this.primaryButtonTextName = 'edit';
    } else {
      this.primaryButtonTextName = 'place';
    }
  }
}
