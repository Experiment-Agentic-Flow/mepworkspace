/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';

import * as fromESState from '../+state/es-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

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

  readonly totalColumnsNumberRef = 4;
  readonly boundMethodNamePrimaryButton = 'getSelectionResult';
  readonly boundMethodNameSecondaryButton = 'closeWindow';
  readonly secondaryButtonTextName = 'cancel';

  constructor(
    private readonly handlerService: ErrorHandlerService,
    private readonly storeError: Store<fromESState.ErrorState>,
    private readonly storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly storeSelProps: Store<fromESState.SelectablePropertiesState>
  ) { }

  /**
   * on init
   */
  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);

    this.setPrimaryButtonText();
    this.setTrimbleId();
    this.setNumberOfPropertyColumns();
    this.setError();


    if (window['aptrinsic']) {
      // passing user and account objects:
      window['aptrinsic']('identify',
        {
          // User Fields
          'id': 'unique-user-id', // Required for logged in app users
          'email': 'userEmail@address.com',
          'firstName': 'John',
          'lastName': 'Smith',
          'signUpDate': 1522697426479, // unix time in ms
          'plan': 'gold', // Custom attributes - please create those custom attributes in Aptrinsic via Account Settings to be tracked.
          'price': 95.5,
          'userHash': '' // optional transient for HMAC identification
        },
        {
          // Account Fields
          'id': 'IBM', // Required
          'name': 'International Business Machine',
          'Program': 'Platinum' // flat custom attributes
        });
    }
  }

  /**
   * Sets trimble id
   */
  setTrimbleId() {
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
  setNumberOfPropertyColumns() {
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
  setError() {
    this.storeError.pipe(select(fromESState.getError)).subscribe(data => {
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
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = 'edit';
    } else {
      if (UserConfig.category === UserConfig.pipesCategory) {
        this.primaryButtonTextName = 'draw';
      } else {
        this.primaryButtonTextName = 'place';
      }
    }
  }
}
