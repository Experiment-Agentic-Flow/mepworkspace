/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESState from '../+state/es-shell.reducer';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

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
  // TODO: get bound object and methods names from wpf as input
  boundObjectName = 'boundObj';
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  sub: Subscription;

  constructor(
    private readonly translateService: TranslateService,
    private readonly handlerService: ErrorHandlerService,
    private readonly errorStore: Store<fromESState.ErrorState>,
    private storeTrimbleId: Store<fromESState.TrimbleIdState>
  ) {
    translateService.setDefaultLang('en');
    translateService.use('en');
  }

  /**
   * on init
   */
  ngOnInit() {
    this.errorStore.pipe(select(fromESState.getError)).subscribe(data => {
      this.handlerService.handleError(data);
      console.log(data);
      console.log("error from shell");
      // call loading screen
    });

    this.sub = this.storeTrimbleId
      .pipe(select(fromESState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data;
        this.enablePrimaryButton = this.foundTrimbleId ? true : false;
        this.serializeOutputData();
      });
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  /**
   * Serializes output data
   */
  serializeOutputData() {
    this.serializedOutput = JSON.stringify({
      trimble_id: this.foundTrimbleId,
      system_type: this.systemType,
      error_code: ''
    });
  }
}
