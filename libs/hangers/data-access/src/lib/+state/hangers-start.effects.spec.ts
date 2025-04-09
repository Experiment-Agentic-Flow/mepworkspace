/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';

import { HangersStartEffects } from './hangers-start.effects';
import * as startActions from './hangers-start.actions';
import { Observable, of } from 'rxjs';
import { StoreModule } from '@ngrx/store';
import { Ticket } from '../models/ticket.model';
import { HangersUiClientService } from '../services/hangers-ui-client.service';

describe('Hangers Start Distribution Effects Tests', () => {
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
      startDistribution() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({})],
      providers: [
        provideMockActions(() => actions),
        HangersStartEffects,
        provideMockStore({ initialState }),
        { provide: HangersUiClientService, useFactory: () => hangersUIClientService },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('startDistribution should dispatch startDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersStartEffects>(HangersStartEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const expectedTicket: Ticket = {
      id: 'abc',
      status: 'a',
      job: '',
      propertySet: null,
    };

    jest.spyOn(service, 'startDistribution').mockImplementation(() => of(expectedTicket));

    const action = startActions.StartDistribution({});

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: '',
      },
    });

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.startDistribution).toBeObservable(
      hot('b', {
        b: startActions.StartDistributionSuccess(),
      })
    );
  });

  it('startDistribution should dispatch startDistributionCanceled', () => {
    // Arrange
    const effects = TestBed.inject<HangersStartEffects>(HangersStartEffects);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const expectedTicket: Ticket = {
      id: 'abc',
      status: 'a',
      job: '',
      propertySet: null,
    };

    jest.spyOn(service, 'startDistribution').mockImplementation(() => of(expectedTicket));

    const action = startActions.StartDistribution({});

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Cancel',
      },
    });

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.startDistribution).toBeObservable(
      hot('b', {
        b: startActions.StartDistributionCanceled(),
      })
    );
  });

  it('startDistribution should call catchError', () => {
    // Arrange
    const effects = TestBed.inject<HangersStartEffects>(HangersStartEffects);

    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    jest.spyOn(service, 'startDistribution').mockReturnValue(cold('#', {}, 'error'));

    const action = startActions.StartDistribution({});

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: '',
      },
    });

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.startDistribution).toBeObservable(
      hot('a', {
        a: startActions.StartDistributionCanceled(),
      })
    );
  });
});
