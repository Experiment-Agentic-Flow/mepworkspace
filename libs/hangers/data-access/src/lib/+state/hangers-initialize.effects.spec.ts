/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { addMatchers, hot, initTestScheduler } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';

import * as initActions from './hangers-initialize.actions';
import { HangersInitializeEffects } from './hangers-initialize.effects';
import { HangersConfigService } from '../services/hangers-config.service';

let actions: Observable<any>;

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
      EqualDistances: false,
      DistanceFromFitting: 0.0,
    },
    hangersOptionsLoaded: false,
  },
};

describe('Initialize Distribution Effects Test', () => {
  beforeEach(() => {
    initTestScheduler();
    addMatchers();
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        provideMockActions(() => actions),
        HangersInitializeEffects,
        provideMockStore({ initialState }),
        HttpHandler,
        HttpClient,
        HangersConfigService,
      ],
    }).compileComponents();
  });

  it('InitDistributionFailure should dispatch InitDistributionNoAction', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const params: string[] = [];
    const action = initActions.InitDistributionFailure({ nullParams: params });

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.initDistributionFailure).toBeObservable(
      hot('-a', {
        a: initActions.InitDistributionNoAction(),
      })
    );
  });

  it('InitDistribution should dispatch InitDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionSuccess({
        distributionKey: 'CALC-HANGERS',
        platformURL: 'dummy-url.com',
      }),
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });

  it('InitDistribution should dispatch InitDistributionNoAction', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        distributionKey: 'dummy-text-distributionKey',
      },
    });

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionNoAction(),
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });
});
