/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromQCState from '../+state/quick-connector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { NodeSolution } from '../util/element-model';
import { UserConfig } from '../user-config/user-config';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from 'http-status-codes';
import { HttpErrorResponse } from '@angular/common/http';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { DataSharingService } from '@hcworkspace/teklamep/shared/data-sharing';

@Component({
  selector: 'hcworkspace-quick-connector-shell',
  templateUrl: './quick-connector-shell.component.html',
  styleUrls: ['./quick-connector-shell.component.scss'],
})
export class QuickConnectorShellComponent implements OnInit {
  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    if (!this.alreadyClosed) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByXButton, {});
    }
  }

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
  alreadyClosed = false;
  consent = undefined;
  private gainsightKey: string;

  constructor(
    private readonly storeSolutions: Store<fromQCState.SolutionsState>,
    private readonly storeError: Store<fromQCState.ErrorState>,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly aptrinsicService: AptrinsicService,
    private readonly identifyService: IdentifyService,
    private readonly dataSharingService: DataSharingService,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.gainsightKey = gainsightKey;
  }

  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.storeSolutions.pipe(select(fromQCState.getSelectedSolution)).subscribe((selectedSolution) => {
      this.selectedSolution = selectedSolution;
      this.parsedValue = JSON.stringify({
        node_solution: selectedSolution === null ? '' : selectedSolution.nodeSolutionJson,
      });
      this.enablePrimaryButton = !!this.selectedSolution;
    });

    //this.setupDataSharing();
    // Check for errors
    this.setError();
  }

  /**
   * Sets the user details and
   */
  private setupGainsight() {
    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
    this.userInfoStore.pipe(select(fromSharedState.getUserDetails)).subscribe((user) => {
      this.identifyService.setupAptrinsic(user, IdentifyService.defaultQCAccount, this.gainsightKey);
    });
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    this.dataSharingService.consent.subscribe((userConsent) => {
      this.consent = userConsent.toString();
      if (userConsent) {
        this.setupGainsight();
        this.aptrinsicService.shouldTrackData(true);
      } else {
        this.aptrinsicService.shouldTrackData(false);
      }
    });
    if (UserConfig.Consent === '') {
      this.dataSharingService.showModal();
    } else if (UserConfig.Consent.toLocaleLowerCase() === 'true') {
      this.setupGainsight();
    }
  }

  /**
   * Sets error
   */
  private setError() {
    this.storeError.pipe(select(fromQCState.getError)).subscribe((error) => {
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
        window[this.boundObjectName][boundObjectSetErrorMethod](error.status.toString());
      }
    });
  }

  /**
   * Function called when the cancel buton is pressed
   */
  closeWindow(): void {
    if (this.consent && window[this.boundObjectName]) {
      window[this.boundObjectName][this.boundMethodDataSharingConsent](this.consent);
    }
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByCloseButton, {});
    this.alreadyClosed = true;
  }

  /**
   * Function called when the connect button is pressed
   */
  pressConnect(): void {
    if (this.consent && window[this.boundObjectName]) {
      window[this.boundObjectName][this.boundMethodDataSharingConsent](this.consent);
    }
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.pressedConnect, {});
    this.alreadyClosed = true;
  }
}
