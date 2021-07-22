/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { URLProvider } from './url.provider';
import { HangersState } from '../+state/hangers.reducer';
import { Store } from '@ngrx/store';
import { take } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { getHangersState, getPlatformURL } from '../+state/hangers.selectors';

@Injectable()
export class HangerURLProvider extends URLProvider {
  constructor(private store: Store<HangersState>) {
    super();
  }

  public getURL(): string {
    // let url: string = null;
    // alert("getUrl - 1 phase" + url);
 
    //   this.store.select(getPlatformURL).subscribe((value: string) => {
    //     url = value;
    //   });
    // alert("getUrl - 2 phase" + url);

    return "https://api-stg.trimble.com/t/trimble.com/mep-networkmodel-dev/1.0/calculation/api/v1";
  }
}
