/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable } from 'rxjs';
import { hot } from 'jest-marbles';
import { TestBed } from '@angular/core/testing';

import * as initActions from './hangers-initialize.actions';
import { HangersInitializeEffects } from './hangers-initialize.effects';

let actions: Observable<any>;

describe('Initialize Distribution Effects Test', () => {
  beforeEach(() => {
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

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [provideMockActions(() => actions), HangersInitializeEffects, provideMockStore({ initialState })],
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

    // Act
    actions = hot('-a', {
      a: initActions.InitDistribution({ spinnerLabel: 'Processing distribution', spinnerVisible: true }),
    });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionSuccess({
        distributionKey: 'CALC-HANGERS',
      }),
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });

  it('InitDistribution should dispatch InitDistributionNoAction', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        distributionKey: 'dummy-text-distributionKey',
      },
    });

    // Act
    actions = hot('a', {
      a: initActions.InitDistribution({ spinnerLabel: 'Processing distribution', spinnerVisible: true }),
    });

    // Assert
    const expected = hot('a', {
      a: initActions.InitDistributionNoAction(),
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });
});
