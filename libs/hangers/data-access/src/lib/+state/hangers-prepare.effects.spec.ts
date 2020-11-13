import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from '@nrwl/angular/testing';

import { HangersPrepareEffects } from './hangers-prepare.effects';
import { HangersInitializeEffects } from './hangers-initialize.effects';
import * as prepareActions from './hangers-prepare.actions';
import { Observable, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
//import { RouterTestingModule } from '@angular/router/testing';
import { HangersConfigServiceProvider } from '../services/hangers-config-service-provider';
//import { HangersConfigService } from '../services/hangers-config.service';
import { HttpClient, HttpHandler } from '@angular/common/http';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { URLProvider } from '../services/url.provider';
import { Router } from '@angular/router';
import { DistributionRouter } from '../distribution-router';
import { Injectable } from '@angular/core';
import { TransferStatus } from '../models/transfer-status.model';
import { ClientController } from '../services/client-controller';
import { StoreModule } from '@ngrx/store';


describe('HangersPrepareEffects', () => {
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
        TableName: '',
        EqualDistances: false,
        DistanceFromFitting: 0.0
      },
      hangersOptionsLoaded: false
    }
  };

  let status: TransferStatus;
  // tslint:disable-next-line: prefer-const
  let simpleStatus: TransferStatus;

  @Injectable()
  class ControllerMock extends ClientController {
    public applyModel(): void {}

    public prepareControlCalculation(): void {}

    public getTransferStatus(): TransferStatus {
      return status;
    }

    public getSessionId(): string {
      return '';
    }

    public cancelApplyModel(): void {}

    public cancelUpload(): void {}

    public isAvailable(): boolean {
      return true;
    }
  }

  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();
    TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule, StoreModule.forRoot({})], //StoreModule.forRoot({}), EffectsModule.forRoot([]),
      providers: [
        { provide: ClientController, useClass: ControllerMock },
        provideMockActions(() => actions),
        HangersInitializeEffects,
        HangersPrepareEffects,
        provideMockStore({ initialState }),
        DistributionRouter,
        {
          provide: Router,
          useClass: class {
            navigate = jasmine.createSpy('navigate');
          }
        },

        HangersConfigServiceProvider,
        URLProvider,
        
        //{ provide: HangersConfigServiceProvider, useClass: HangersConfigServiceMock },
       
        
        
        HangersPropertiesClientService,
        
        //HttpHandler,
        //HttpClient
      ]
    });
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('loadModelProperties completed should dispatch loadModelPropertiesSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    const expectedValue = { a: 'a' };
    spyOn(propertyClientService, 'getProperties').and.returnValue(of(expectedValue));

    // Act
    actions = hot('-a', { a: prepareActions.LoadModelProperties() });

    // Assert
    expect(effects.loadModelProperties).toBeObservable(
      hot('-a', {
        a: prepareActions.LoadModelPropertiesSuccess({ distributionProperties: expectedValue })
      })
    );
  });

 
});
