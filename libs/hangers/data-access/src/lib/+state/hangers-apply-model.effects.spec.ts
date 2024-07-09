/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';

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
      imports: [RouterTestingModule],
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

  //TODO Fix tests

  // it('StartApplyModel should dispatch PollApplyModel', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
  //   const action = applyModelActions.StartApplyModel();

  //   // Act
  //   actions = hot('-a', { a: action });

  //   // Assert
  //   expect(effects.startApplyModel).toBeObservable(
  //     hot('-a', {
  //       a: applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true }),
  //     })
  //   );
  // });

  // it('PollApplyModel should dispatch ApplyModelSuccess', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
  //   const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   spyOn(controller, 'isAvailable').and.callFake(() => true);
  //   spyOn(controller, 'getTransferStatus').and.returnValue(new Promise<TransferStatus>(() => {returnCode: ReturnCodes.Succeeded; status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: action });

  //   // Assert
  //   jasmine.clock().tick(500);
  //   expect(effects.pollApplyModel).toBeObservable(
  //     hot('-a', {
  //       a: applyModelActions.ApplyModelSuccess(),
  //     })
  //   );
  // });

  // it('PollApplyModel should dispatch ApplyModelFailed', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
  //   const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   spyOn(controller, 'isAvailable').and.callFake(() => true);
  //   spyOn(controller, 'getTransferStatus').and.returnValue(new Promise<TransferStatus>(() => {returnCode: ReturnCodes.Succeeded; status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: action });

  //   // Assert
  //   expect(effects.pollApplyModel).toBeObservable(
  //     hot('-a', {
  //       a: applyModelActions.ApplyModelFailed(),
  //     })
  //   );
  // });

  // it('PollApplyModel should dispatch PollApplyModel - Return Code: InProgress', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
  //   const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const spyDispatch = spyOn(store, 'dispatch');

  //   spyOn(controller, 'isAvailable').and.callFake(() => true);
  //   spyOn(controller, 'getTransferStatus').and.returnValue(new Promise<TransferStatus>(() => {returnCode: ReturnCodes.Succeeded; status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: action });
  //   // Assert
  //   expect(effects.pollApplyModel).toBeObservable(
  //     hot('-a', {
  //       a: applyModelActions.ApplyModelIgnore(),
  //     })
  //   );

  //   jasmine.clock().tick(500);
  //   effects.pollApplyModel.subscribe(() =>
  //     expect(spyDispatch).toHaveBeenCalledWith(
  //       applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true })
  //     )
  //   );
  // });

  // it('PollApplyModel should dispatch ApplyModelIgnore', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersApplyModelEffects>(HangersApplyModelEffects);
  //   const action = applyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   spyOn(controller, 'isAvailable').and.callFake(() => true);
  //   spyOn(controller, 'getTransferStatus').and.returnValue(new Promise<TransferStatus>(() => {returnCode: ReturnCodes.Succeeded; status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: action });
  //   jasmine.clock().tick(500);
  //   // Assert
  //   expect(effects.pollApplyModel).toBeObservable(
  //     hot('-a', {
  //       a: applyModelActions.ApplyModelIgnore(),
  //     })
  //   );
  // });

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
