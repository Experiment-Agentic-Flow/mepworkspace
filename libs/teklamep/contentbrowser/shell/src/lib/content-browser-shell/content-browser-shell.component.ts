/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as fromPSState from '../../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store, select } from '@ngrx/store';
import { Product } from '@hcworkspace/teklamep/productselector/util';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Component({
  selector: 'mep-content-browser-shell',
  templateUrl: './content-browser-shell.component.html',
  styleUrls: ['./content-browser-shell.component.scss'],
})
export class ContentBrowserShellComponent implements OnInit {

  foundTrimbleId = '';
  boundObjectName: string;
  parsedValue: string;
  private selectedItem: Product;

  constructor(
    private readonly storeTrimbleId: Store<fromPSState.TrimbleIdState>,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>,) {}

  ngOnInit(): void {
    const url = new URL(window.location.href);
    this.boundObjectName = UserConfig.setBoundObject(url);
    this.setTrimbleId();

    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
  }

    /**
   * Sets trimble id
   */
     private setTrimbleId() {
      this.storeTrimbleId.pipe(select(fromPSState.getTrimbleId)).subscribe(data => {
        this.foundTrimbleId = data;
        //this.enablePrimaryButton = !!this.foundTrimbleId && this.foundTrimbleId !== UserConfig.TrimbleIdForEdit;
  
        if (window.parent !== window.self && this.selectedItem !== null && window[this.boundObjectName] === undefined) {
          this.parsedValue = JSON.stringify({
            trimble_id: this.foundTrimbleId,
            trimbim_url: this.selectedItem.trimbimUrl
          });
        } else {
          this.parsedValue = JSON.stringify({
            trimble_id: this.foundTrimbleId
          });
        }
      });
    }

  closeWindow(): void {}

  placeItem(): void {}
}
