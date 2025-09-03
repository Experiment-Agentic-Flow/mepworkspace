/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersPrepareModelFacade } from './hangers-prepare-model.facade';
import * as prepareActions from './hangers-prepare.actions';
import * as startActions from './hangers-start.actions';
import { Actions } from '@ngrx/effects';
import { EMPTY } from 'rxjs';
import { Issue } from '../models/issue.model';
import { IssueDefinition } from '../models/issue-definition.model';

describe('HangersPrepareModelFacade', () => {
  let facade: HangersPrepareModelFacade;
  let store: MockStore;

  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers({ legacyFakeTimers: true });

    TestBed.configureTestingModule({
      providers: [
        HangersPrepareModelFacade,
        provideMockStore(),
        { provide: Actions, useValue: EMPTY }
      ],
    });

    facade = TestBed.inject(HangersPrepareModelFacade);
    store = TestBed.inject(MockStore);
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('dispatchPollCheckStatus', () => {
    it('should dispatch PollCheckStatus action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPollCheckStatus();

      expect(spy).toHaveBeenCalledWith(prepareActions.PollCheckStatus());
    });
  });

  describe('dispatchRunCheckFinished', () => {
    it('should dispatch RunCheckFinished action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchRunCheckFinished();

      expect(spy).toHaveBeenCalledWith(prepareActions.RunCheckFinished());
    });
  });

  describe('dispatchPrepareDistributionFailure', () => {
    it('should dispatch PrepareDistributionFailure action with correct parameters', () => {
      const spy = jest.spyOn(store, 'dispatch');
      const issues: Issue[] = [{ id: 'test', issueType: 'Error', affectedEntities: [] }];
      const issueDefinitions: IssueDefinition[] = [{
        id: 'test',
        name: 'Test',
        longName: 'Test Long',
        description: 'Test Description',
        tags: [],
        definitions: []
      }];

      facade.dispatchPrepareDistributionFailure(issues, issueDefinitions);

      expect(spy).toHaveBeenCalledWith(
        prepareActions.PrepareDistributionFailure({ issues, issueDefinitions })
      );
    });
  });

  describe('dispatchPrepareDistributionIgnore', () => {
    it('should dispatch PrepareDistributionIgnore action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPrepareDistributionIgnore();

      expect(spy).toHaveBeenCalledWith(prepareActions.PrepareDistributionIgnore());
    });
  });

  describe('dispatchCheckFinished', () => {
    it('should dispatch CheckFinished action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchCheckFinished();

      expect(spy).toHaveBeenCalledWith(prepareActions.CheckFinished());
    });
  });

  describe('dispatchPollUploadModelStatus', () => {
    it('should dispatch PollUploadModelStatus action', () => {
      const spy = jest.spyOn(store, 'dispatch');

      facade.dispatchPollUploadModelStatus();

      expect(spy).toHaveBeenCalledWith(prepareActions.PollUploadModelStatus());
    });
  });

  describe('dispatchPollUploadModelStatusProgress', () => {
    it('should dispatch PollUploadModelStatusProgress action with correct status', () => {
      const spy = jest.spyOn(store, 'dispatch');
      const status = 'InProgress';

      facade.dispatchPollUploadModelStatusProgress(status);

      expect(spy).toHaveBeenCalledWith(
        prepareActions.PollUploadModelStatusProgress({ status })
      );
    });
  });

  describe('dispatchStartDistribution', () => {
    it('should dispatch StartDistribution action with correct sessionId', () => {
      const spy = jest.spyOn(store, 'dispatch');
      const sessionId = 'test-session-id';

      facade.dispatchStartDistribution(sessionId);

      expect(spy).toHaveBeenCalledWith(
        startActions.StartDistribution({ sessionId })
      );
    });
  });

  describe('delayPollCheckStatus', () => {
    it('should call dispatchPollCheckStatus after delay', () => {
      const spy = jest.spyOn(facade, 'dispatchPollCheckStatus');
      const delay = 1000;

      facade.delayPollCheckStatus(delay);

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(delay);

      expect(spy).toHaveBeenCalled();
    });

    it('should use default delay of 500ms if not specified', () => {
      const spy = jest.spyOn(facade, 'dispatchPollCheckStatus');

      facade.delayPollCheckStatus();

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(499);
      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('delayPollUploadModelStatus', () => {
    it('should call dispatchPollUploadModelStatus after delay', () => {
      const spy = jest.spyOn(facade, 'dispatchPollUploadModelStatus');
      const delay = 1000;

      facade.delayPollUploadModelStatus(delay);

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(delay);

      expect(spy).toHaveBeenCalled();
    });

    it('should use default delay of 500ms if not specified', () => {
      const spy = jest.spyOn(facade, 'dispatchPollUploadModelStatus');

      facade.delayPollUploadModelStatus();

      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(499);
      expect(spy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      expect(spy).toHaveBeenCalled();
    });
  });
});
