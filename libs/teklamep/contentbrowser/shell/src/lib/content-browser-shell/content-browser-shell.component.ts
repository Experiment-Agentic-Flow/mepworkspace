/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store, select } from '@ngrx/store';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { FORBIDDEN, UNAUTHORIZED } from 'http-status-codes';
import { EntityState } from '../+state/content-browser.reducer';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { combineLatest } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-content-browser-shell',
  templateUrl: './content-browser-shell.component.html',
  styleUrls: ['./content-browser-shell.component.scss'],
})
export class ContentBrowserShellComponent implements OnInit {
  primaryButtonTextName = 'place';
  boundObjectName: string;
  parsedValue: string;
  trimbleIdForEdit: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  isPrimaryButtonEnabled = false;
  navbarDisabled = false;
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];

  private selectedItem: any;
  private currentWarning: { name: string; type: string };

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly handlerService: ErrorHandlerService,
    private router: Router
  ) {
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
    this.setError();
    this.setSelectedItem();
    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
    if (UserConfig.TrimbleIdForEdit) {
      this.trimbleIdForEdit = UserConfig.TrimbleIdForEdit;
      this.primaryButtonTextName = 'edit';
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
      this.isPrimaryButtonEnabled = this.selectedItem && Object.keys(this.selectedItem).length !== 0 && !this.selectedItem.displayText && this.selectedItem.componentId !== this.trimbleIdForEdit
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
          trimble_id: this.selectedItem ? this.selectedItem.componentId : '',
        });
      }
    });
  }

  closeWindow(): void {}

  placeItem(): void {}
}
