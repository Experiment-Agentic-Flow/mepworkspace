/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store, select } from '@ngrx/store';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { FORBIDDEN, UNAUTHORIZED } from 'http-status-codes';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { combineLatest } from 'rxjs';
import { first } from 'rxjs/operators';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { DataSharingService } from '@hcworkspace/teklamep/shared/data-sharing';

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

  primaryButtonTextName = 'place';
  boundObjectName: string;
  parsedValue: string;
  trimbleIdForEdit: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodDataSharingConsent = 'setDataSharingConsent';
  boundMethodNameSecondaryButton = 'closeWindow';
  isPrimaryButtonEnabled = false;
  navbarDisabled = false;
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];
  alreadyClosed = false;
  consent = undefined;
  private gainsightKey: string;
  private selectedItem: any;
  private currentWarning: { name: string; type: string };

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly identifyService: IdentifyService,
    private readonly aptrinsicService: AptrinsicService,
    private readonly dataSharingService: DataSharingService,
    private router: Router,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.gainsightKey = gainsightKey;
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([_, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter.id);
      this.breadCrumbs = selectedFilterCategories.map((filter) => ({ name: filter.filterHeading }));
    });
  }

  ngOnInit(): void {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);

    this.setupDataSharing();
    this.setError();
    this.setSelectedItem();
    if (UserConfig.PreselectedProductType && !UserConfig.IsEditMode) {
      this.navbarDisabled = true;
    }
    if (UserConfig.IsEditMode) {
      this.trimbleIdForEdit = UserConfig.TrimbleIdForEdit;
      this.primaryButtonTextName = 'edit';
    }
  }

  /**
   * Sets the user details and
   */
  private setupGainsight() {
    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
    this.userInfoStore
      .pipe(select(fromSharedState.getUserDetails))
      .pipe(first((data) => !!data))
      .subscribe((user) => {
        this.identifyService.setupAptrinsic(user, IdentifyService.defaultCBAccount, this.gainsightKey);
      });
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    this.dataSharingService.consent.subscribe((userConsent) => {
      this.consent = userConsent;
      if (window[this.boundObjectName]) {
        window[this.boundObjectName][this.boundMethodDataSharingConsent](this.consent.toString());
      }
      if (userConsent) {
        this.setupGainsight();
        this.aptrinsicService.shouldTrackData(true);
      } else {
        this.aptrinsicService.shouldTrackData(false);
      }
    });
    if (UserConfig.Consent === '') {
      this.dataSharingService.showModal();
    } else if (UserConfig.Consent?.toLocaleLowerCase() === 'true') {
      this.setupGainsight();
      this.consent = true;
    }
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
      this.navbarDisabled = true;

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
        const additionalParameters = this.trimbleIdForEdit
          ? { errorType: 'warning', issuedId: this.trimbleIdForEdit }
          : { errorType: 'warning' };
        window['newrelic'].noticeError(warning, additionalParameters);
        this.handlerService.toggleWarning(warning);
      } else if (!!this.currentWarning) {
        this.handlerService.toggleWarning(this.currentWarning, true);
      }
      this.currentWarning = warning;
    });
  }

  selectionIndexChanged(index: number) {
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
    this.contentBrowserFacade.changeSelectedEntity({});
    this.router.navigate(['/selector']);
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

  closeWindow(): void {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByCloseButton, {});
    this.alreadyClosed = true;
  }

  closeWindowByPlacing(): void {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.ClosedByPlaceButton, {});
    this.alreadyClosed = true;
  }
}
