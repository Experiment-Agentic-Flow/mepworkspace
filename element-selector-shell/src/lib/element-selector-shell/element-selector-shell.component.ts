// Copyright (c) Trimble Inc. All rights reserved.
import { Component, OnInit } from '@angular/core';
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
export class ElementSelectorShellComponent implements OnInit {
  primaryButtonTextName = 'Place';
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
    private selectablePropertiesStore: Store<fromESState.SelectablePropertiesState>
  ) {
    translateService.setDefaultLang('en');

    translateService.use('en');
  }

  ngOnInit() {
    this.errorStore.pipe(select(fromESState.getError)).subscribe(data => {
      this.errorData = data;
      this.handlerService.handleError(data);
      //call loading screen 
    });

    this.sub = this.selectablePropertiesStore
      .pipe(select(fromESState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data.trimbleId;
        this.enablePrimaryButton = this.foundTrimbleId ? true : false;
        this.serializeOutputData();
      });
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
