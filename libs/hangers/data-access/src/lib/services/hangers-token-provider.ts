/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TokenProvider } from './token.provider';
import { HangersState } from '../+state/hangers.reducer';
import { Store } from '@ngrx/store';
import { take } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { getHangersState } from '../+state/hangers.selectors';

@Injectable()
export class HangersTokenProvider extends TokenProvider {
  constructor(private store: Store<HangersState>) {
    super();
  }

  public getToken(): string {
    let token: string = null;

    this.store
      .select(getHangersState)
      .pipe(take(1))
      .subscribe((s) => (token = s.accessToken));
    return token;
  }
}
