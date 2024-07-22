/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable } from 'rxjs';
import { ApplyIdFacade } from './apply-id-facade';
import { ApplyIdState } from './apply-id-reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ApplyConduitIdReturnCodes } from '../../models/apply-id-return-codes';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ApplyIdReceiveController } from '../../receive-controllers/apply-id-receive-controller';
import { ApplyIdClick, ChangeDialogDimensions } from './apply-id-actions';
import { selectValidSelection } from './apply-id-selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

describe('ApplyIdFacade', () => {
  let actions$: Observable<any>;
  let facade: ApplyIdFacade;
  let store: MockStore<ApplyIdState>;
  let state: ApplyIdState;
  let messageService: ReceiveMessageHandler;

  const initialState = {
    validSelection: ApplyConduitIdReturnCodes.ValidSelection,
  };
  let localStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ApplyIdFacade,
        provideMockActions(() => actions$),
        {
          provide: ReceiveMessageHandler,
          useValue: {
            registerController: jest.fn(() => new ApplyIdReceiveController(localStorageService)),
          },
        },
        { provide: LocalStorageService, useValue: localStorageService },
        provideMockStore({ initialState }),
      ],
    });

    store = TestBed.inject(MockStore);

    messageService = TestBed.inject(ReceiveMessageHandler);

    facade = new ApplyIdFacade(store, messageService, localStorageService);

    state = {
      validSelection: ApplyConduitIdReturnCodes.ValidSelection,
    };
    store.setState(state);
  });

  it('should resize the window', () => {
    // Arrange
    const height = 500;
    const width = 200;
    const dispatch = jest.spyOn(store, 'dispatch');

    // Act
    facade.windowResize(500, 200);

    // Assert
    expect(dispatch).toHaveBeenCalledWith(ChangeDialogDimensions({ height, width }));
  });

  it('should validate the selection', () => {
    // Arrange
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectValidSelection.projector(state);

    // Act
    facade.validateApplySelection().subscribe((result) => {
      // Assert
      expect(result).toBe(ApplyConduitIdReturnCodes.ValidSelection);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should set the local storage item and dispatch ApplyId click action', () => {
    // Arrange
    const id = 'test-id';
    const dispatch = jest.spyOn(store, 'dispatch');
    const localStorageSpy = jest.spyOn(Object.getPrototypeOf(localStorage), 'setItem');

    // Act
    facade.applyIdClick(id);

    // Assert
    expect(localStorageSpy).toHaveBeenCalledWith('applyIdResponse', '');
    expect(dispatch).toHaveBeenCalledWith(ApplyIdClick({ id }));
  });

  it('should dispatch SendClosePopupAction action when sendClosePopupAction is called', () => {
    // Arrange
    const spy = jest.spyOn(store, 'dispatch');

    // Act
    facade.closePopupAction();

    // Assert
    expect(spy).toHaveBeenCalled();
  });
});
