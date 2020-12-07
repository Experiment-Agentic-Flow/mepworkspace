/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';

import * as initActions from './hangers-initialize.actions';
import * as prepareActions from './hangers-prepare.actions';
import { HangersInitializeEffects } from './hangers-initialize.effects';
import { HangersConfigService } from '../services/hangers-config.service';
import { HangersConfigServiceProvider } from '../services/hangers-config-service-provider';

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
      DistanceFromFitting: 0.0
    },
    hangersOptionsLoaded: false
  }
};

class HangersConfigServiceMock extends HangersConfigServiceProvider {
  public getParamsFromUrl(key: string) {}
  public loadConfig() {}
  public loadDefaultConfig() {}
  public getDefaultUrl(): Observable<string> {
    throw new Error();
  }
}

describe('Initialize Distribution Effects Test', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        provideMockActions(() => actions),
        HangersInitializeEffects,
        provideMockStore({ initialState }),
        HttpHandler,
        HttpClient,
        HangersConfigService,
        { provide: HangersConfigServiceProvider, useClass: HangersConfigServiceMock }
      ]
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
        a: initActions.InitDistributionNoAction()
      })
    );
  });

  it('InitDistributionSuccess should dispatch LoadUserPreferences', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        hangersOptionsLoaded: true
      }
    });

    // Act
    actions = hot('-a', {
      a: initActions.InitDistributionSuccess({
        accessToken: 'a',
        sessionId: 'b',
        distributionKey: 'c',
        platformURL: 'd'
      })
    });

    // Assert
    expect(effects.initDistributionSuccess).toBeObservable(hot('-a', { a: prepareActions.LoadUserPreferences() }));
  });

  it('InitDistributionSuccess should dispatch PollUploadModelStatus', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);

    // Act
    actions = hot('-a', {
      a: initActions.InitDistributionSuccess({
        accessToken: 'a',
        sessionId: 'b',
        distributionKey: 'c',
        platformURL: 'd'
      })
    });

    // Assert
    expect(effects.initDistributionSuccess).toBeObservable(hot('-a', { a: prepareActions.PollUploadModelStatus() }));
  });

  it('InitDistribution should dispatch InitDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));
    spyOn(configService, 'getParamsFromUrl')
      .withArgs('access_token')
      .and.returnValue('a')
      .withArgs('session_id')
      .and.returnValue('b')
      .withArgs('platform')
      .and.returnValue('dummy-platform');

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionSuccess({
        accessToken: 'a',
        sessionId: 'b',
        distributionKey: 'CALC-HANGERS-EN12056',
        platformURL: 'dummy-url.com'
      })
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });

  it('InitDistribution should dispatch InitDistributionFailure accessToken and sessionId are null', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);
    const nullParams: string[] = ['accessToken', 'sessionId'];

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));
    spyOn(configService, 'getParamsFromUrl')
      .withArgs('access_token')
      .and.returnValue(null)
      .withArgs('session_id')
      .and.returnValue(null)
      .withArgs('platform')
      .and.returnValue(null)

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionFailure({nullParams})
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });

  it('InitDistribution should dispatch InitDistributionFailure access_token is null', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);
    const nullParams: string[] = ['accessToken'];

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));
    spyOn(configService, 'getParamsFromUrl')
      .withArgs('access_token')
      .and.returnValue(null)
      .withArgs('session_id')
      .and.returnValue('b')
      .withArgs('platform')
      .and.returnValue(null)

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionFailure({nullParams})
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });

  it('InitDistribution should dispatch InitDistributionFailure sessionId is null', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);
    const nullParams: string[] = ['sessionId'];

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));
    spyOn(configService, 'getParamsFromUrl')
      .withArgs('access_token')
      .and.returnValue('a')
      .withArgs('session_id')
      .and.returnValue(null)
      .withArgs('platform')
      .and.returnValue(null)

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionFailure({nullParams})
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
        accessToken: 'dummy-text-accessToken',
        sessionId: 'dummy-text-sessionId',
        distributionKey: 'dummy-text-distributionKey',
      }
    });

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));

    // Act
    actions = hot('-a', { a: initActions.InitDistribution() });

    // Assert
    const expected = hot('-a', {
      a: initActions.InitDistributionNoAction()
    });

    expect(effects.initDistribution).toBeObservable(expected);
  });
});
