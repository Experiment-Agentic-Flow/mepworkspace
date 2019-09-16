/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESState from '../+state/es-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';

@Component({
  selector: 'app-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss']
})
export class ElementSelectorShellComponent implements OnInit, OnDestroy {
  primaryButtonTextName: string;
  secondaryButtonTextName = 'Cancel';
  enablePrimaryButton = true;
  foundTrimbleId = '';
  systemType = '';
  serializedOutput = '';
  boundObjectName: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  errorSub: Subscription;
  trimbleIdSub: Subscription;
  selPropsSub: Subscription;
  numberOfColumns: number;
  currentError: string;
  readonly totalColumnsNumberRef = 4;

  constructor(
    private readonly translateService: TranslateService,
    private readonly handlerService: ErrorHandlerService,
    private readonly storeError: Store<fromESState.ErrorState>,
    private readonly storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly storeSelProps: Store<fromESState.SelectablePropertiesState>
  ) {
    translateService.addLangs(['en']);
    translateService.setDefaultLang('en');
    const browserLang = translateService.getBrowserLang();
    translateService.use(
      browserLang.match(/en/) ? browserLang : translateService.getDefaultLang()
    );
  }

  /**
   * on init
   */
  ngOnInit() {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);

    this.storeError.pipe(select(fromESState.getError)).subscribe(data => {
      this.serializeOutputData();
      this.currentError = JSON.stringify(data);
      const boundObjectSetErrorMethod = 'setErrorCode';
      window[this.boundObjectName][boundObjectSetErrorMethod](
        this.currentError
      );
      this.handlerService.handleError(data);
    });

    this.trimbleIdSub = this.storeTrimbleId
      .pipe(select(fromESState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data;
        this.enablePrimaryButton = this.foundTrimbleId ? true : false;
        this.serializeOutputData();
      });

    this.selPropsSub = this.storeSelProps
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.numberOfColumns = data.selectablePropertiesHeader.length + 1;
      });
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
    if (this.trimbleIdSub) {
      this.trimbleIdSub.unsubscribe();
    }
    if (this.errorSub) {
      this.errorSub.unsubscribe();
    }
    if (this.selPropsSub) {
      this.selPropsSub.unsubscribe();
    }
  }

  /**
   * Serializes output data
   */
  serializeOutputData() {
    this.serializedOutput = JSON.stringify({
      trimble_id: this.foundTrimbleId,
      system_type: this.systemType,
      error_code: this.currentError
    });
  }
}
