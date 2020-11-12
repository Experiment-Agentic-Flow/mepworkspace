import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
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

describe('EffectsTests', () => {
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
        { provide: HangersConfigServiceProvider, useClass: HangersConfigServiceMock },
      ]
    });
  });

  it('InitDistributionFailed should dispatch InitDistributionNoAction', () => {
    // Arrange
    const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
    const params: string[] = [];
    const action = initActions.InitDistributionFailed({ nullParams: params });

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.initDistributionFailed).toBeObservable(
      hot('-a', {
        a: initActions.InitDistributionNoAction()
      })
    );
  });

  it('InitDistributionSuccess should dispatch LoadModelProperties', () => {
    // Arrange
   const effects = TestBed.inject<HangersInitializeEffects>(HangersInitializeEffects);
   const configService = TestBed.inject(HangersConfigServiceProvider);

   spyOn(configService, 'getDefaultUrl').and.callFake(() => of('test'));
   spyOn(configService, 'getParamsFromUrl')
   .withArgs('access_token').and.returnValue('a')
   .withArgs('session_id').and.returnValue('b')
   .withArgs('platform').and.returnValue(null);

   // Act
   actions = hot('-a', { a: initActions.InitDistributionSuccess({
       accessToken: 'a',
       sessionId: 'b',
       calcKey: 'c',
       platformURL: 'd'
     })});

   // Assert
   expect(effects.initDistributionSuccess).toBeObservable(
     hot('-a', { a: prepareActions.LoadModelProperties() })
   );
});
});
