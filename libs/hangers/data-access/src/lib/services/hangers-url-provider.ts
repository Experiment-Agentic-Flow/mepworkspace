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
 
    //   this.store.select(getPlatformURL).subscribe((value: string) => {
    //     url = value;
    //   });

    // return url;
    return "https://localhost:44367/calculation/api/v1";
  }
}
