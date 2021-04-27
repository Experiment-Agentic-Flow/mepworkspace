/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { hot, cold } from '@nrwl/angular/testing';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';

import { SharedEffects } from './shared-state.effects';
import * as actions from '../lib/shared-state.actions';
import { ErrorState, UserInfoState } from './shared-state.reducer';
import { StateMocks } from './state.mocks';

describe('SharedEffects', () => {
  const stringEmpty = '';
  let sharedEffects: SharedEffects;
  let actions$: Observable<any>;
  let store: MockStore<{
    userInfo: UserInfoState;
  }>;
  const mockedState = {
    userInfo: {
      id: '',
      email: '',
      firstName: '',
      lastName: '',
      signUpDate: 0,
    },
    Error: {
      error: null,
      warning: null,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        SharedEffects,
        provideMockStore({ initialState: mockedState }),
        provideMockActions(() => actions$),
        {
          provide: 'msdsApiUrl',
          useValue: stringEmpty,
        },
        {
          provide: 'trimbleIdentityUrl',
          useValue: stringEmpty,
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    });
    sharedEffects = TestBed.inject(SharedEffects);
    store = TestBed.inject<
      Store<{
        userInfo: UserInfoState;
        Error: ErrorState;
      }>
    >(Store) as MockStore<{
      userInfo: UserInfoState;
      Error: ErrorState;
    }>;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadUserInfo success', () => {
    actions$ = hot('-a', {
      a: actions.getUserInfo(),
    });

    spyOn((sharedEffects as any).userInfoService, 'getUserInfo').and.returnValue(of(StateMocks.userDetails));

    expect(sharedEffects.loadUserInfo$).toBeObservable(
      hot('-a', {
        a: actions.loadUserInfoSuccess({ userDetails: StateMocks.userDetails }),
      })
    );
  });

  it('loadUserInfo fail', () => {
    actions$ = hot('-a', {
      a: actions.getUserInfo(),
    });

    spyOn((sharedEffects as any).userInfoService, 'getUserInfo').and.returnValue(cold('#'));

    expect(sharedEffects.loadUserInfo$).toBeObservable(
      hot('-(a|)', {
        a: actions.loadUserInfoFail(),
      })
    );
  });
});
