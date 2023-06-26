/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromQCState from '../+state/quick-connector-shell.reducer';
import { NodeSolution } from '../util/element-model';
import { UserConfig } from '../user-config/user-config';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UNAUTHORIZED, FORBIDDEN, NOT_FOUND } from 'http-status-codes';
import { HttpErrorResponse } from '@angular/common/http';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { AptrinsicService, GainsightHelper, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import * as fromQCShellAction from './../+state/quick-connector-shell.actions';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { QuickConnectorReceiveController } from '../quick-connector-receive-controller';
import {
  DataTransformationType,
  QuickConnectorConfig,
  RequestController,
  UserConfig as SharedUserConfig,
} from '@hcworkspace/teklamep/shared/utils/user-config';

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

  @HostListener('document:keydown.enter') onEnterKeydownHandler() {
    if(!!this.selectedSolution)
    {
      this.pressConnect();
      if (window[this.boundObjectName] !== undefined && window[this.boundObjectName][this.boundMethodNamePrimaryButton] !== undefined) {
        window[this.boundObjectName][this.boundMethodNamePrimaryButton](this.parsedValue);
      }
    }
  }

  enablePrimaryButton = true;
  selectedSolution: NodeSolution;
  boundObjectName: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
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
    private readonly receiveMessageService: ReceiveMessageHandler,
    private readonly storeError: Store<fromQCState.ErrorState>,
    private readonly requestController: RequestController,
    private readonly handlerService: ErrorHandlerService,
    private readonly aptrinsicService: AptrinsicService,
    private readonly gainsightHelper: GainsightHelper,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.receiveMessageService.registerController(
      new QuickConnectorReceiveController(() => this.initializeWhenLayoutIsChanged())
    );
    this.gainsightKey = gainsightKey;
  }

  ngOnInit() {
    const url = new URL(window.location.href);
    SharedUserConfig.setCommunicationConfig<QuickConnectorConfig>(url, {
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
      dtoNodeJson: DataTransformationType.JsonParse,
      uiLanguage: DataTransformationType.Default,
    });
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.storeSolutions.pipe(select(fromQCState.getSelectedSolution)).subscribe((selectedSolution) => {
      this.selectedSolution = selectedSolution;
      this.parsedValue = JSON.stringify({
        node_solution: selectedSolution === null ? '' : selectedSolution.nodeSolutionJson,
      });
      this.enablePrimaryButton = !!this.selectedSolution;
    });

    this.setupDataSharing();
    // Check for errors
    this.setError();
  }

  /**
   * Initialize the state when  layout will be changed
   */
  initializeWhenLayoutIsChanged() {
    this.handlerService.resetErrorsAndWarnings();
    this.storeSolutions.dispatch(fromQCShellAction.refreshState());
    this.storeSolutions.dispatch(fromQCShellAction.loadSolutions());
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    this.gainsightHelper.consent.subscribe((userConsent) => (this.consent = userConsent));
    this.gainsightHelper.setupDataSharing(
      this.gainsightKey,
      IdentifyService.defaultQCAccount,
      SharedUserConfig.BasePortalConfig?.consent ?? UserConfig.Consent,
      this.boundObjectName
    );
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
    this.requestController.closeWindow();
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByCloseButton, {});
    this.alreadyClosed = true;
  }

  /**
   * Function called when the connect button is pressed
   */
  pressConnect(): void {
    this.requestController.place(this.parsedValue);
    this.requestController.closeWindow();
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.pressedConnect, {});
    this.alreadyClosed = true;
  }
}
