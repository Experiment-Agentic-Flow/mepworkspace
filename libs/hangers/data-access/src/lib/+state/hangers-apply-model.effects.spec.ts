/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { map, Observable, of, } from 'rxjs';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';

import * as HangersApplyModelActions from './hangers-apply-model.actions';
import * as applyModelActions from './hangers-apply-model.actions';
import { HangersApplyModelEffects } from './hangers-apply-model.effects';
import { ClientController } from '../services/client-controller';
import { ReturnCodes, TransferStatus } from '../models/transfer-status.model';
import { HangersState } from './hangers.reducer';
import { Store } from '@ngrx/store';

describe('Apply Model Effects Test', () => {
  let actions: Observable<any>;
 
  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();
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
    jasmine.clock().uninstall();
  });

  it('StartApplyModel should dispatch PollApplyModel', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.StartApplyModel();
    const successAction = HangersApplyModelActions.ApplyModelSuccess();
    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    // Act
    actions = hot('-a', { a: action });

    // Assert
    effects.startApplyModel.subscribe((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true }),
        })
      );
      expect(spyDispatch).toHaveBeenCalledWith(successAction);
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollApplyModel should dispatch ApplyModelSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const successAction = HangersApplyModelActions.ApplyModelSuccess();
    const controller = TestBed.inject<ClientController>(ClientController);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');
  
    spyOn(controller, 'isAvailable').and.returnValue(true);
    spyOn(controller, 'getTransferStatus').and.returnValue(of({ returnCode: ReturnCodes.Succeeded, status: 'dummy' }));
  
    // Act
    actions = hot('-a', { a: action });
    effects.pollApplyModel.subscribe((result) => {
      // Assert
      expect(result).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelSuccess(),
        }));
      expect(spyDispatch).toHaveBeenCalledWith(successAction);
    });
  
    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollApplyModel should dispatch ApplyModelFailed', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const failAction = HangersApplyModelActions.ApplyModelFailed();
    const controller = TestBed.inject<ClientController>(ClientController);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(new Observable<TransferStatus>(() => {returnCode: ReturnCodes.Failed; status: 'dummy' }));

    // Act
    actions = hot('-a', { a: action });

    // Assert
    effects.pollApplyModel.subscribe((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelFailed(),
        })
      );
      expect(spyDispatch).toHaveBeenCalledWith(failAction);
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollApplyModel should dispatch PollApplyModel - Return Code: InProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(new Observable<TransferStatus>(() => {returnCode: ReturnCodes.Succeeded; status: 'dummy' }));

    // Act
    actions = hot('-a', { a: action });

    // Assert
    effects.pollApplyModel.pipe(map((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelIgnore(),
        })
      );
    }))

    jasmine.clock().tick(500);
    
    effects.pollApplyModel.pipe(map(() =>
      expect(spyDispatch).toHaveBeenCalledWith(
        applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true })
      )
    ));
  });

  it('PollApplyModel should dispatch ApplyModelIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(new Observable<TransferStatus>(() => {returnCode: ReturnCodes.InProgress; status: 'dummy' }));
    
    // Act
    actions = hot('-a', { a: action });
    jasmine.clock().tick(500);
    
    // Assert
    effects.pollApplyModel.pipe(map((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelIgnore(),
        })
      );
    }))
  });

  it('ApplyModelSuccess should dispatch ApplyModelFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.ApplyModelSuccess();

    // Act
    actions = hot('-a', { a: action });

    // Assert
    effects.applyModelSuccess.pipe(map((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }),
        })
      );
    }))
  });

  it('ApplyModelFailed should dispatch ApplyModelFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
    const action = applyModelActions.ApplyModelFailed();

    // Act
    actions = hot('-a', { a: action });

    // Assert
    effects.applyModelFailed.pipe(map((applyModel) => {
      expect(applyModel).toBeObservable(
        hot('-a', {
          a: applyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }),
        })
      );
    }));
  });
});
