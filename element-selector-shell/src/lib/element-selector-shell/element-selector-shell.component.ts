import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESState from '../+state/es-shell.reducer';
import { TranslateService } from '@ngx-translate/core';
import { OnDestroy } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss']
})
export class ElementSelectorShellComponent implements OnInit, OnDestroy {
  primaryButtonTextName = 'Place';
  secondaryButtonTextName = 'Cancel';
  enablePrimaryButton = true;
  foundTrimbleId = '';
  systemType = '';
  serializedOutput = '';
  //TODO: get bound object and methods names from wpf as input
  boundObjectName = 'boundObj';
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  sub: Subscription;

  constructor(
    private selectablePropertiesStore: Store<
      fromESState.SelectablePropertiesState
    >,
    private readonly translateService: TranslateService
  ) {
    translateService.setDefaultLang('en');

    translateService.use('en');
  }

  ngOnInit() {
    this.sub = this.selectablePropertiesStore
      .pipe(select(fromESState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data.trimbleId;
        this.enablePrimaryButton = this.foundTrimbleId ? true : false;
        this.serializeOutputData();
      });
  }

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
