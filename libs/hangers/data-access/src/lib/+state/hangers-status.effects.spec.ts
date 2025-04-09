/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';

import { HangersStatusEffects } from './hangers-status.effects';
import * as statusActions from './hangers-status.actions';
import { Observable, of } from 'rxjs';
import { URLProvider } from '../services/url.provider';
import { StoreModule } from '@ngrx/store';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import { ClientController } from '../services/client-controller';

describe('Hangers Distribution Status Effects Tests', () => {
  let actions: Observable<any>;
  
  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers({ legacyFakeTimers: true });

    const initialState = {
      hangers: {
        accessToken: '',
        sessionId: '',
        distributionKey: '',
        progressStatus: '',
        prepareStatus: '',
        issues: [],
        platformURL: '',
        hangersOptions: {
          TableName: '',
          EqualDistances: false,
          DistanceFromFitting: 0.0,
        },
        hangersOptionsLoaded: false,
      },
    };

    const hangersUIClientService: HangersUiClientService = <any>{
      getDistributionStatus() {},
      getTicketFromSession() {},
      startDistribution() {}
    }

    const clientController: ClientController = <any>{
      getTransferStatus() {},
      getSessionId() {},
      isAvailable() {},
    }
  
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({})],
      providers: [
        provideMockActions(() => actions),
        HangersStatusEffects,
        provideMockStore({ initialState }),
        { provide: ClientController, useFactory: () => clientController  },
        { provide: HangersUiClientService, useFactory: () => hangersUIClientService },
        URLProvider,
      ],
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('PollDistributionStatus should dispatch PollDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const status = 'Succeeded';

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      },
    });

    jest.spyOn(service, 'getDistributionStatus').mockImplementation(() => of(status));

    const spyDispatch = jest.spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );

    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionSuccess())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionCanceled', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const status = 'Failed';

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      },
    });

    jest.spyOn(service, 'getDistributionStatus').mockImplementation(() => of(status));

    const spyDispatch = jest.spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );

    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionCanceled())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - status is InProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const status = 'InProgress';

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      },
    });

    jest.spyOn(service, 'getDistributionStatus').mockImplementation(() => of(status));

    const spyDispatch = jest.spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );

    jest.advanceTimersByTime(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - status is Created', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const status = 'Created';

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      },
    });

    jest.spyOn(service, 'getDistributionStatus').mockImplementation(() => of(status));

    const spyDispatch = jest.spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );

    jest.advanceTimersByTime(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - no retrived status', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const store = TestBed.inject<MockStore>(MockStore);

    const status = '';

    jest.spyOn(service, 'getDistributionStatus').mockImplementation(() => of(status));

    const spyDispatch = jest.spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );

    jest.advanceTimersByTime(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );
  });

  it('PollDistributionStatusSuccess should dispatch PollDistributionFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(HangersStatusEffects);

    const store = TestBed.inject<MockStore>(MockStore);
    const spyDispatch = jest.spyOn(store, 'dispatch');
    store.setState({
      hangers: {
        progressStatus: 'Success',
      },
    });
    const action = statusActions.PollDistributionSuccess();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistributionSuccess).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionFinished(),
      })
    );
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionFinished())
    );
  });
});
