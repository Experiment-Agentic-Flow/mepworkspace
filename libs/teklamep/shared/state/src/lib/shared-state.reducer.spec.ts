/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as sharedReducer from './shared-state.reducer';
import * as sharedActions from './shared-state.actions';
import { using } from 'jasmine-test-cases';
import { StateMocks } from './state.mocks';
import { IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { TestBed } from '@angular/core/testing';
import { TeklamepSharedStateModule } from './teklamep-shared-state.module';

describe('Shared State reducer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedStateModule],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: '',
        },
      ],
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
          sharedReducer.initialUserInfoState.user,
        ],
        [
          sharedActions.loadUserInfoSuccess({
            userDetails: null,
          }),
          null,
        ],
        [
          sharedActions.loadUserInfoSuccess({
            userDetails: StateMocks.userDetails,
          }),
          StateMocks.userDetails,
        ],
        [
          // load fail
          sharedActions.loadUserInfoFail(),
          IdentifyService.userFields,
        ]
      )
      .it('actions', (selectProductAction, expectedUserInfo) => {
        const result = sharedReducer.reducerUserInfo(sharedReducer.initialUserInfoState, selectProductAction);
        expect(result.user).toEqual(expectedUserInfo);
      });

    it('selector', () => {
      const result = sharedReducer.getUserDetails({
        UserInfo: StateMocks.mockUserInfoState,
      });
      expect(result).toEqual(StateMocks.mockUserInfoState.user);
    });
  });

  describe('Error ', () => {
    it('undefined error state', () => {
      const result = sharedReducer.reducerErrors(undefined, {} as any);
      expect(result).toEqual(sharedReducer.initialErrorState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          sharedReducer.initialErrorState.error,
        ],
        [
          sharedActions.displayError({
            newError: null,
          }),
          null,
        ],
        [
          sharedActions.displayError({
            newError: StateMocks.mockError,
          }),
          StateMocks.mockError,
        ]
      )
      .it('error actions', (action, expectedError) => {
        const result = sharedReducer.reducerErrors(sharedReducer.initialErrorState, action);
        expect(result.error).toEqual(expectedError);
      });

    using
      .cases(
        [
          // unknown action
          {} as any,
          sharedReducer.initialErrorState.warning,
        ],
        [
          sharedActions.displayWarning({
            newWarning: null,
          }),
          null,
        ],
        [
          sharedActions.displayWarning({
            newWarning: StateMocks.mockWarning,
          }),
          StateMocks.mockWarning,
        ]
      )
      .it('warning actions', (action, expectedWarning) => {
        const result = sharedReducer.reducerErrors(sharedReducer.initialErrorState, action);
        expect(result.warning).toEqual(expectedWarning);
      });

    it('error selector', () => {
      const result = sharedReducer.getError({
        Error: StateMocks.mockErrorState,
      });
      expect(result).toEqual(StateMocks.mockErrorState.error);
    });

    it('warning selector', () => {
      const result = sharedReducer.getWarning({
        Error: StateMocks.mockErrorState,
      });
      expect(result).toEqual(StateMocks.mockErrorState.warning);
    });
  });
});
