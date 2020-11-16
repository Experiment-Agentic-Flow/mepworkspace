import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';

import * as initActions from './hangers-initialize.actions';
import * as prepareActions from './hangers-prepare.actions';
import { HangersInitializeEffects } from './hangers-initialize.effects';
import { HangersConfigService } from '../services/hangers-config.service';
import { HangersConfigServiceProvider } from '../services/hangers-config-service-provider';
import { Store, StoreModule } from '@ngrx/store';
import { hangersReducer } from './hangers.reducer';
import { getHangersState } from './hangers.selectors';

let actions: Observable<any>;

const initialState = {
  HangersState: {
    accessToken: '',
    sessionId: '',
    calculationKey: '',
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
        provideMockStore({
          selectors: [
            {
              selector: getHangersState,
              value: {
                accessToken: '',
                sessionId: '',
                calculationKey: '',
                progressStatus: '',
                prepareStatus: ''
              }
            }
          ]
        }),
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

  it('InitDistributionSuccess should dispatch LoadModelProperties', () => {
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
    expect(effects.initDistributionSuccess).toBeObservable(hot('-a', { a: prepareActions.LoadModelProperties() }));
  });

  it('InitDistribution should dispatch InitDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const configService = TestBed.inject(HangersConfigService);

    const store = TestBed.inject<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<any>;

    store.setState({
      ...initialState
    });

    spyOn(configService, 'getDefaultUrl').and.callFake(() => of('dummy-url.com'));
    spyOn(configService, 'getParamsFromUrl')
      .withArgs('access_token')
      .and.returnValue('a')
      .withArgs('session_id')
      .and.returnValue('b')
      .withArgs('platform')
      .and.returnValue('dummy-platform');

    const action = initActions.InitDistribution();

    // Act
    actions = hot('-a', { a: action });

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
});
