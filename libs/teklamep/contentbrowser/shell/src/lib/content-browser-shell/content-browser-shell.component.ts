/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store, select } from '@ngrx/store';
import { Product } from '@hcworkspace/teklamep/productselector/util';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { FORBIDDEN, UNAUTHORIZED } from 'http-status-codes';

@Component({
  selector: 'mep-content-browser-shell',
  templateUrl: './content-browser-shell.component.html',
  styleUrls: ['./content-browser-shell.component.scss'],
})
export class ContentBrowserShellComponent implements OnInit {
  foundTrimbleId = '';
  boundObjectName: string;
  parsedValue: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  isPrimaryButtonEnabled = true;

  private selectedItem: Product;

  constructor(
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly handlerService: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.setError();
    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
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

      this.isPrimaryButtonEnabled = false;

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
        this.handlerService.toggleWarning(warning);
      }
    });
  }

  closeWindow(): void {}

  placeItem(): void {}
}
