/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromQCState from '../+state/quick-connector-shell.reducer';
import { NodeSolution } from '../util/element-model';
import { UserConfig } from '../user-config/user-config';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from 'http-status-codes';
import { HttpErrorResponse } from '@angular/common/http';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';

@Component({
  selector: 'hcworkspace-quick-connector-shell',
  templateUrl: './quick-connector-shell.component.html',
  styleUrls: ['./quick-connector-shell.component.scss']
})
export class QuickConnectorShellComponent implements OnInit {
  enablePrimaryButton = true;
  selectedSolution: NodeSolution;
  boundObjectName: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'cancelSelection';
  boundMethodDataSharingConsent = 'setDataSharingConsent';
  primaryButtonTextName = 'connect';
  secondaryButtonTextName = 'cancel';
  primaryButtonEnableState = true;
  secondaryButtonEnableState = true;
  parsedValue: string;
  currentError: string;

  constructor(
    private readonly storeSolutions: Store<fromQCState.SolutionsState>,
    private readonly storeError: Store<fromQCState.ErrorState>,
    private readonly handlerService: ErrorHandlerService,
  ) {}

  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.storeSolutions
      .pipe(select(fromQCState.getSelectedSolution))
      .subscribe(selectedSolution => {
        this.selectedSolution = selectedSolution;
        this.parsedValue = JSON.stringify({
          node_solution:
            selectedSolution === null ? '' : selectedSolution.nodeSolutionJson
        });
        this.enablePrimaryButton = !!this.selectedSolution;
      });

    // Check for errors
    this.setError();
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromQCState.getError)).subscribe(error => {      
      if (error) {
          if (error instanceof HttpErrorResponse && error.status !== undefined && error.status == NOT_FOUND) {
          this.handlerService.showError(errorUtil.noDataError);
          return;
        }
      }
      this.handlerService.handleError(error);
      if (!error || !error.status) {
        return;
      }
      if (error.status !== UNAUTHORIZED && error.status !== FORBIDDEN) {
        return;
      }
      // if an authorization error occurs, the selector will emit the error, which will be handled by error handling service
      this.currentError = JSON.stringify(error);
      const boundObjectSetErrorMethod = 'setErrorCode';
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][boundObjectSetErrorMethod](
          error.status.toString()
        );
      }
    });
  }

  /**
   * Method called on place/edit button
   */
   primaryButtonMethod() {
    let consent = Number(sessionStorage.getItem("consent"));
    if (consent && window[this.boundObjectName]) {
      window[this.boundObjectName][this.boundMethodDataSharingConsent](consent);
    }
  }

  /**
   * Method called on cancel button
   */
  secondaryButtonMethod() {
    let consent = Number(sessionStorage.getItem("consent"));
    if (consent && window[this.boundObjectName]) {
      window[this.boundObjectName][this.boundMethodDataSharingConsent](consent);
    }
  }
}
