/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersApplyModelFacade } from './hangers-apply-model.facade';
import * as HangersApplyModelActions from './hangers-apply-model.actions';
import { Actions } from '@ngrx/effects';
import { EMPTY } from 'rxjs';

describe('HangersApplyModelFacade', () => {
  let facade: HangersApplyModelFacade;
  let store: MockStore;

  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers({ legacyFakeTimers: true });

    TestBed.configureTestingModule({
      providers: [
        HangersApplyModelFacade,
        provideMockStore(),
        { provide: Actions, useValue: EMPTY }
      ],
    });

    facade = TestBed.inject(HangersApplyModelFacade);
    store = TestBed.inject(MockStore);
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('dispatchPollApplyModel', () => {
    it('should dispatch PollApplyModel action with correct parameters', () => {
      const spy = jest.spyOn(store, 'dispatch');
      const spinnerLabel = 'test.label';
      const spinnerVisible = true;

      facade.dispatchPollApplyModel(spinnerLabel, spinnerVisible);

      expect(spy).toHaveBeenCalledWith(
        HangersApplyModelActions.PollApplyModel({
          spinnerLabel,
          spinnerVisible
        })
      );
    });
  });

  describe('dispatchApplyModelSuccess', () => {
    it('should dispatch ApplyModelSuccess action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchApplyModelSuccess();

      expect(spy).toHaveBeenCalledWith(HangersApplyModelActions.ApplyModelSuccess());
    });
  });

  describe('dispatchApplyModelFailed', () => {
    it('should dispatch ApplyModelFailed action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchApplyModelFailed();

      expect(spy).toHaveBeenCalledWith(HangersApplyModelActions.ApplyModelFailed());
    });
  });

  describe('dispatchApplyModelFinished', () => {
    it('should dispatch ApplyModelFinished action with default parameters', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchApplyModelFinished();

      expect(spy).toHaveBeenCalledWith(
        HangersApplyModelActions.ApplyModelFinished({
          spinnerLabel: '',
          spinnerVisible: false
        })
      );
    });

    it('should dispatch ApplyModelFinished action with provided parameters', () => {
      const spy = jest.spyOn(store, 'dispatch');
      const spinnerLabel = 'test.finish';
      const spinnerVisible = true;

      facade.dispatchApplyModelFinished(spinnerLabel, spinnerVisible);

      expect(spy).toHaveBeenCalledWith(
        HangersApplyModelActions.ApplyModelFinished({
          spinnerLabel,
          spinnerVisible
        })
      );
    });
  });

  describe('delayPollApplyModel', () => {
    it('should call dispatchPollApplyModel after delay', () => {
      const spy = jest.spyOn(facade, 'dispatchPollApplyModel');
      const spinnerLabel = 'test.delayed';
      const spinnerVisible = true;
      const delay = 1000;

      facade.delayPollApplyModel(spinnerLabel, spinnerVisible, delay);

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(delay);

      expect(spy).toHaveBeenCalledWith(spinnerLabel, spinnerVisible);
    });

    it('should use default delay of 500ms if not specified', () => {
      const spy = jest.spyOn(facade, 'dispatchPollApplyModel');
      const spinnerLabel = 'test.default.delay';
      const spinnerVisible = true;

      facade.delayPollApplyModel(spinnerLabel, spinnerVisible);

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(499);
      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      expect(spy).toHaveBeenCalledWith(spinnerLabel, spinnerVisible);
    });
  });
});
