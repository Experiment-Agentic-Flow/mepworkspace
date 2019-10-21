/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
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
  systemType = '';
  serializedOutput = '';
  boundObjectName: string;
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';
  parsedValue: {
    trimble_id: string;
    system_type: string;
    error_code: string;
  };

  constructor(
    private readonly translateService: TranslateService,
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>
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

    this.storeTrimbleId
      .pipe(select(fromPSState.getTrimbleId))
      .subscribe(data => {
        this.foundTrimbleId = data;
        this.enablePrimaryButton = !!this.foundTrimbleId;
        this.parsedValue = {
          trimble_id: this.foundTrimbleId,
          system_type: this.systemType,
          error_code: null
        };
      });
  }
}
