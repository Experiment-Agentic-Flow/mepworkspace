/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersStatusFacade } from './hangers-status.facade';
import * as statusActions from './hangers-status.actions';
import * as applyModelActions from './hangers-apply-model.actions';
import { Actions } from '@ngrx/effects';
import { EMPTY } from 'rxjs';

describe('HangersStatusFacade', () => {
  let facade: HangersStatusFacade;
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HangersStatusFacade,
        provideMockStore(),
        { provide: Actions, useValue: EMPTY }
      ],
    });

    facade = TestBed.inject(HangersStatusFacade);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('dispatchPollDistributionSuccess', () => {
    it('should dispatch PollDistributionSuccess action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPollDistributionSuccess();

      expect(spy).toHaveBeenCalledWith(statusActions.PollDistributionSuccess());
    });
  });

  describe('dispatchPollDistributionStatus', () => {
    it('should dispatch PollDistributionStatus action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPollDistributionStatus();

      expect(spy).toHaveBeenCalledWith(statusActions.PollDistributionStatus());
    });
  });

  describe('dispatchPollDistributionCanceled', () => {
    it('should dispatch PollDistributionCanceled action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPollDistributionCanceled();

      expect(spy).toHaveBeenCalledWith(statusActions.PollDistributionCanceled());
    });
  });

  describe('dispatchStartApplyModel', () => {
    it('should dispatch StartApplyModel action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchStartApplyModel();

      expect(spy).toHaveBeenCalledWith(applyModelActions.StartApplyModel());
    });
  });

  describe('delayPollDistributionStatus', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.clearAllTimers();
    });

    it('should call dispatchPollDistributionStatus after delay', () => {
      const spy = jest.spyOn(facade, 'dispatchPollDistributionStatus');

      facade.delayPollDistributionStatus(1000);

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1000);

      expect(spy).toHaveBeenCalled();
    });

    it('should use default delay of 500ms if not specified', () => {
      const spy = jest.spyOn(facade, 'dispatchPollDistributionStatus');

      facade.delayPollDistributionStatus();

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(499);
      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      expect(spy).toHaveBeenCalled();
    });
  });
});
