/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';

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

  constructor(
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>
  ) {
  }

  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.setPrimaryButtonText();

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
   * set input name for primary button
   */
  private setPrimaryButtonText() {
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = 'edit';
    } else {
      this.primaryButtonTextName = 'place';
    }
  }
}
