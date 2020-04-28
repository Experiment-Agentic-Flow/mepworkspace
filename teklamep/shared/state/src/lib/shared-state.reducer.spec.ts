/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as sharedReducer from './shared-state.reducer';
import * as sharedActions from './shared-state.actions';
import { using } from 'jasmine-test-cases';
import { StateMocks } from './state.mocks';
import { IdentifyService } from '@contentselectorworkspacenew/shared/gainsight';
import { TestBed } from '@angular/core/testing';
import { SharedStateModule } from './shared-state.module';

describe('Shared State reducer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SharedStateModule],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: ''
        }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('User info', () => {
    it('undefined user info state', () => {
      const result = sharedReducer.reducerUserInfo(undefined, {} as any);
      expect(result).toEqual(sharedReducer.initialUserInfoState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          sharedReducer.initialUserInfoState.user
        ],
        [
          sharedActions.loadUserInfoSuccess({
            userDetails: null
          }),
          null
        ],
        [
          sharedActions.loadUserInfoSuccess({
            userDetails: StateMocks.userDetails
          }),
          StateMocks.userDetails
        ],
        [
          // load fail
          sharedActions.loadUserInfoFail(),
          IdentifyService.userFields
        ]
      )
      .it('actions', (selectProductAction, expectedUserInfo) => {
        const result = sharedReducer.reducerUserInfo(
          sharedReducer.initialUserInfoState,
          selectProductAction
        );
        expect(result.user).toEqual(expectedUserInfo);
      });

    it('selector', () => {
      const result = sharedReducer.getUserDetails({
        UserInfo: StateMocks.mockUserInfoState
      });
      expect(result).toEqual(StateMocks.mockUserInfoState.user);
    });
  });
});
