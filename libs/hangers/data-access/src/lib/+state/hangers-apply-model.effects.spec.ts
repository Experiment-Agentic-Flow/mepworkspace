/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, } from 'rxjs';
import { fakeAsync, flush, TestBed } from '@angular/core/testing';

import * as applyModelActions from './hangers-apply-model.actions';
import { HangersApplyModelEffects } from './hangers-apply-model.effects';
import { ClientController } from '../services/client-controller';
import { ReturnCodes } from '../models/transfer-status.model';
import { HangersState } from './hangers.reducer';
import { Store } from '@ngrx/store';
import { hot } from 'jest-marbles';

describe('Apply Model Effects Test', () => {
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
          EqualDistances: false,
          DistanceFromFitting: 0.0,
        },
        hangersOptionsLoaded: false,
      },
    };

    const clientController: ClientController = <any>{
      getTransferStatus() {},
      getSessionId() {},
      isAvailable() {},
      applyModel() {}
    }

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockActions(() => actions),
        { provide: ClientController, useFactory: () => clientController },
        HangersApplyModelEffects,
        provideMockStore({ initialState }),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('StartApplyModel should dispatch PollApplyModel', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.StartApplyModel();

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.startApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true }),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('PollApplyModel should dispatch ApplyModelSuccess', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);
  
    jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
    jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.Succeeded, status: 'dummy' }));
  
    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelSuccess(),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('PollApplyModel should dispatch ApplyModelFailed', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
    jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.Failed, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelFailed(),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('PollApplyModel should dispatch PollApplyModel - Return Code: InProgress', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = jest.spyOn(store, 'dispatch');

    jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
    jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.InProgress, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: action });

    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelIgnore(),
      })
    );

    jest.advanceTimersByTime(500);
    effects.pollApplyModel.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(
        applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true })
      )
    );

    // Trigger the observable
    flush();
  }));

  it('PollApplyModel should dispatch ApplyModelIgnore', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
    jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.InProgress, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: action });
    jest.advanceTimersByTime(500);
    
    // Assert
    expect(effects.pollApplyModel).toBeObservable(
      hot('-a', {
        a: applyModelActions.ApplyModelIgnore(),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('ApplyModelSuccess should dispatch ApplyModelFinished', fakeAsync(() => {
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

    // Trigger the observable
    flush();
  }));

  it('ApplyModelFailed should dispatch ApplyModelFinished', fakeAsync(() => {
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

    // Trigger the observable
    flush();
  }));
});
