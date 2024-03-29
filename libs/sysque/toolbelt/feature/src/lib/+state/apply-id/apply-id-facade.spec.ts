/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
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
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service'

describe('ApplyIdFacade', () => {
    let actions$: Observable<any>;
    let facade: ApplyIdFacade;
    let store: MockStore<ApplyIdState>;
    let state: ApplyIdState;
    let messageService: ReceiveMessageHandler;
    let backendService: BackendService;
    backendService = {
        messageHandler: { sendRequest: jest.fn() },
        onShowWindow: jest.fn(() => of(true)),
    } as unknown as BackendService;

    const initialState = {
        validSelection: ApplyConduitIdReturnCodes.ValidSelection
    }
    let localStorageService = <LocalStorageService><unknown>{
        updateDispatchLocalStorage: jest.fn()
    }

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
                    }
                },
                {
                    provide: BackendService, useValue: backendService
                },
                { provide: LocalStorageService, useValue: localStorageService },
                provideMockStore({ initialState })],
        });

        store = TestBed.inject(MockStore);

        messageService = TestBed.inject(ReceiveMessageHandler);

        facade = new ApplyIdFacade(store, messageService, localStorageService, backendService);

        state = {
            validSelection: ApplyConduitIdReturnCodes.ValidSelection
        };
        store.setState(state);
    });

    it('should show the window', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.showWindow();
        expect(backendService.onShowWindow).toHaveBeenCalled();
    });

    it('should resize the window', () => {
        const height = 500;
        const width = 200;
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.windowResize(500, 200);
        expect(dispatch).toHaveBeenCalledWith(ChangeDialogDimensions({ height, width }));
    });

    it('should validate the selection', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        selectValidSelection.projector(state);
        facade.validateApplySelection().subscribe(result => {
            expect(result).toBe(ApplyConduitIdReturnCodes.ValidSelection);
        });
        expect(dispatchSpy).toHaveBeenCalled();
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should set the local storage item and dispatch ApplyId click action', () => {
        const id = 'test-id';
        const dispatch = jest.spyOn(store, 'dispatch');
        const localStorageSpy = jest.spyOn(Object.getPrototypeOf(localStorage), 'setItem')
        facade.applyIdClick(id);
        expect(localStorageSpy).toHaveBeenCalledWith('applyIdResponse', '');
        expect(dispatch).toHaveBeenCalledWith(ApplyIdClick({ id }));
    });
});