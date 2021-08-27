/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { hot, initTestScheduler } from 'jasmine-marbles/es6';
import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';

import * as applyModelActions from './hangers-apply-model.actions';
import { HangersApplyModelEffects } from './hangers-apply-model.effects';
import { HangersConfigService } from '../services/hangers-config.service';
import { Injectable } from '@angular/core';
import { ClientController } from '../services/client-controller';
import { ReturnCodes, TransferStatus } from '../models/transfer-status.model';
import { HangersState } from './hangers.reducer';
import { Store } from '@ngrx/store';

describe('Apply Model Effects Test', () => {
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

  const status: TransferStatus = { returnCode: '', status: '' };

  @Injectable()
  class ControllerMock extends ClientController {
    public getTransferStatus(): TransferStatus {
      return status;
    }

    public getSessionId(): string {
      return '';
    }

    public isAvailable(): boolean {
      return true;
    }
  }

  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();
    initTestScheduler();
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: ClientController, useClass: ControllerMock },
        provideMockActions(() => actions),
        HangersApplyModelEffects,
        provideMockStore({ initialState }),
        HttpHandler,
        HttpClient,
        HangersConfigService,
      ],
    }).compileComponents();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('StartApplyModel should dispatch PollApplyModel', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.StartApplyModel();

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.startApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true }),
      })
    );
  });

  it('PollApplyModel should dispatch ApplyModelSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue({ returnCode: ReturnCodes.Succeeded, status: 'dummy' });

    // Act
    actions = hot('-a', { a: action });

    // Assert
    jasmine.clock().tick(500);
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelSuccess(),
      })
    );
  });

  it('PollApplyModel should dispatch ApplyModelFailed', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue({ returnCode: ReturnCodes.Failed, status: 'dummy' });

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelFailed(),
      })
    );
  });

  it('PollApplyModel should dispatch PollApplyModel - Return Code: InProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue({ returnCode: ReturnCodes.InProgress, status: 'dummy' });

    // Act
    actions = hot('-a', { a: action });
    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelIgnore(),
      })
    );

    jasmine.clock().tick(500);
    effects.pollApplyModel.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(
        applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true })
      )
    );
  });

  it('PollApplyModel should dispatch ApplyModelIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'Updating model', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue({ returnCode: ReturnCodes.InProgress, status: 'dummy' });

    // Act
    actions = hot('-a', { a: action });
    jasmine.clock().tick(500);
    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelIgnore(),
      })
    );
  });

  it('ApplyModelSuccess should dispatch ApplyModelFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.ApplyModelSuccess();

    // Act
    actions = hot('-a', { a: action });
    // Assert
    expect(effects.applyModelSuccess).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }),
      })
    );
  });

  it('ApplyModelFailed should dispatch ApplyModelFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.ApplyModelFailed();

    // Act
    actions = hot('-a', { a: action });
    // Assert
    expect(effects.applyModelFailed).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }),
      })
    );
  });
});
