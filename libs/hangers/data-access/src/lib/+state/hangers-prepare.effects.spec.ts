import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from '@nrwl/angular/testing';

import { HangersPrepareEffects } from './hangers-prepare.effects';
import { HangersInitializeEffects } from './hangers-initialize.effects';
import * as prepareActions from './hangers-prepare.actions';
import { Observable, of } from 'rxjs';
import { HangersConfigServiceProvider } from '../services/hangers-config-service-provider';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { URLProvider } from '../services/url.provider';
import { Router } from '@angular/router';
import { DistributionRouter } from '../distribution-router';
import { Injectable } from '@angular/core';
import { TransferStatus } from '../models/transfer-status.model';
import { ClientController } from '../services/client-controller';
import { StoreModule } from '@ngrx/store';

describe('Hangers Prepare Distribution Effects Tests', () => {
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
        TableName: '',
        EqualDistances: false,
        DistanceFromFitting: 0.0
      },
      hangersOptionsLoaded: false
    }
  };

  const status: TransferStatus = {returnCode: '', status: ""};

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
    // jasmine.clock().uninstall();
    // jasmine.clock().install();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({})],
      providers: [
        { provide: ClientController, useClass: ControllerMock },
        provideMockActions(() => actions),
        HangersInitializeEffects,
        HangersPrepareEffects,
        provideMockStore({ initialState }),
        // DistributionRouter,
        // {
        //   provide: Router,
        //   useClass: class {
        //     navigate = jasmine.createSpy('navigate');
        //   }
        // },
        //HangersConfigServiceProvider,
        URLProvider,
        HangersPropertiesClientService
      ]
    });
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('loadUserPreferences should dispatch loadUserPreferencesSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    const expectedValue = { a: 'a' };
    spyOn(propertyClientService, 'getProperties').and.returnValue(of(expectedValue));

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferences() });

    // Assert
    expect(effects.loadUserPreferences).toBeObservable(
      hot('-a', {
        a: prepareActions.LoadUserPreferencesSuccess({ distributionProperties: expectedValue })
      })
    );
  });

  it('loadUserPreferencesFailure should log error and dispatch PrepareDistributionIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    spyOn(console, 'error'); //todo efenech

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferencesFailure() });

    // Assert
    expect(effects.loadUserPreferencesFailure).toBeObservable(
      hot('-a', {
        a: prepareActions.PrepareDistributionIgnore()
      })
    );

    expect(console.error).toHaveBeenCalledWith( //todo efenech
      'Loading property model failed!'
    );
  });

  it('loadUserPreferencesSuccess should dispatch PollUploadModelStatus', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferencesSuccess({distributionProperties: 'test'}) });

    // Assert
    expect(effects.loadUserPreferencesSuccess).toBeObservable(
      hot('-a', {
        a: prepareActions.PollUploadModelStatus()
      })
    );
  });
});
