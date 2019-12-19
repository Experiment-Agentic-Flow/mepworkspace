/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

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
    private readonly translateService: TranslateService,
    private readonly handlerService: ErrorHandlerService,
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>,
    private readonly storeError: Store<fromPSState.ErrorState>
  ) {
    translateService.addLangs(['en']);
    translateService.setDefaultLang('en');
    const browserLang = translateService.getBrowserLang();
    translateService.use(
      browserLang.match(/en/) ? browserLang : translateService.getDefaultLang()
    );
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
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = 'edit';
    } else {
      this.primaryButtonTextName = 'place';
    }
  }
}
