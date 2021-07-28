/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from '@nrwl/angular/testing';

import { HangersStatusEffects } from './hangers-status.effects';
import * as statusActions from './hangers-status.actions';
import { Observable, of} from 'rxjs';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { URLProvider } from '../services/url.provider';
import { StoreModule } from '@ngrx/store';
import { HangersModelChecksService } from '../services/hangers-model-checks.service';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import { ClientController } from '../services/client-controller';
import { Injectable } from '@angular/core';

describe('Hangers Start Distribution Effects Tests', () => {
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

  
  @Injectable()
  class ControllerMock extends ClientController {
    public applyModel() {}
  }


  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({})],
      providers: [
        { provide: ClientController, useClass: ControllerMock },
        provideMockActions(() => actions),
        HangersStatusEffects,
        provideMockStore({ initialState }),
        HangersModelChecksService,
        HangersUiClientService,
        URLProvider,
        HangersPropertiesClientService
      ]
    });
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('PollDistributionStatus should dispatch PollDistributionSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const service = TestBed.inject<HangersUiClientService>(
        HangersUiClientService
    );
    const status = "Succeeded";

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      }
    });

    spyOn(service, 'getDistributionStatus').and.callFake(() =>
     of(status)
    );

    const spyDispatch = spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );

    effects.pollDistribution.subscribe(() =>
    expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionSuccess())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionCanceled', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const service = TestBed.inject<HangersUiClientService>(
        HangersUiClientService
    );
    const status = "Failed";

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      }
    });

    spyOn(service, 'getDistributionStatus').and.callFake(() =>
     of(status)
    );

    const spyDispatch = spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );

    effects.pollDistribution.subscribe(() =>
    expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionCanceled()))
 
  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - status is InProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const service = TestBed.inject<HangersUiClientService>(
        HangersUiClientService
    );
    const status = "InProgress"

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      }
    });

    spyOn(service, 'getDistributionStatus').and.callFake(() =>
     of(status)
    );

    const spyDispatch = spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();


    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );

    jasmine.clock().tick(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );

  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - status is Created', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const service = TestBed.inject<HangersUiClientService>(
        HangersUiClientService
    );
    const status = "Created"

    const store = TestBed.inject<MockStore>(MockStore);
    store.setState({
      hangers: {
        progressStatus: 'Poll',
      }
    });

    spyOn(service, 'getDistributionStatus').and.callFake(() =>
     of(status)
    );

    const spyDispatch = spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });

     // Assert
     expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );
    
    jasmine.clock().tick(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );
  });

  it('PollDistributionStatus should dispatch PollDistributionStatus - no retrived status', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const service = TestBed.inject<HangersUiClientService>(
        HangersUiClientService
    );

    const store = TestBed.inject<MockStore>(MockStore);

    const status = ""

    spyOn(service, 'getDistributionStatus').and.callFake(() =>
     of(status)
    );

    const spyDispatch = spyOn(store, 'dispatch');

    const action = statusActions.PollDistributionStatus();

    // Act
    actions = hot('a', { a: action });
    
     // Assert
     expect(effects.pollDistribution).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );
    
    jasmine.clock().tick(500);
    effects.pollDistribution.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionStatus())
    );
  });

  it('PollDistributionStatusSuccess should dispatch PollDistributionProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersStatusEffects>(
        HangersStatusEffects
    );
    const controller = TestBed.inject<ClientController>(ClientController);
    const spyUiControllerApplyModel = spyOn(controller, 'applyModel');

    const store = TestBed.inject<MockStore>(MockStore);
    const spyDispatch = spyOn(store, 'dispatch');
    store.setState({
      hangers: {
        progressStatus: 'Success',
      }
    });
    const action = statusActions.PollDistributionSuccess();

    // Act
    actions = hot('a', { a: action });

    // Assert
    expect(effects.pollDistributionSuccess).toBeObservable(
      hot('b', {
        b: statusActions.PollDistributionProgress()
      })
    );
    effects.pollDistribution.subscribe(() =>
    expect(spyDispatch).toHaveBeenCalledWith(statusActions.PollDistributionProgress()))
    expect(spyUiControllerApplyModel).toHaveBeenCalledTimes(1);
  });
});
