/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { Observable, of } from "rxjs";
import { ImportScheduleState } from "./import-schedule-reducer";
import { ImportScheduleFacade } from "./import-schedule-facade";
import { ImportScheduleReturnCodes } from "../../models/import-schedule-return-codes";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { selectFileName } from "./import-schedule-selector";
import { ChangeDialogHeight, ImportScheduleClick } from "./import-schedule-actions";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { ReceiveMessageHandler } from "@mep/web-browser-bridge";
import { ImportScheduleReceiveController } from "../../receive-controllers/import-schedule-receive-controller";

describe('ImportScheduleFacade', () => {
    let actions$: Observable<any>;
    let facade: ImportScheduleFacade;
    let store: MockStore<ImportScheduleState>;
    let state: ImportScheduleState;
    let messageService: ReceiveMessageHandler;
    let backendService: BackendService;
    const initialState = {
        folderPath: 'test',
        statusCode: ImportScheduleReturnCodes.Success
    }
    let localStorageService = <LocalStorageService><unknown>{
        updateDispatchLocalStorage: jest.fn()
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                ImportScheduleFacade,
                provideMockActions(() => actions$),
                {
                    provide: ReceiveMessageHandler,
                    useValue: {
                      registerController: jest.fn(() => new ImportScheduleReceiveController(localStorageService))
                    }
                  },
                { provide: LocalStorageService, useValue: localStorageService },
                provideMockStore({ initialState })],
        });
        store = TestBed.inject(MockStore);

        messageService = TestBed.inject(ReceiveMessageHandler);

        backendService = {
            messageHandler: { sendRequest: jest.fn() },
            onShowWindow: jest.fn(() => of(true)),
          } as unknown as BackendService;

        facade = new ImportScheduleFacade(store, backendService, messageService, localStorageService);

        state = {
            fileName: 'initial file name'
        };
        store.setState(state);
    });

    it('should set the local storage item and dispatch import schedule action', () => {
        const scheduleName = 'test';
        const dispatch = jest.spyOn(store, 'dispatch');
        const localStorageSpy = jest.spyOn(Object.getPrototypeOf(localStorage), 'setItem')
        facade.importSchedule(scheduleName);
        expect(localStorageSpy).toHaveBeenCalledWith('applyScheduleResult', '');
        expect(dispatch).toHaveBeenCalledWith(ImportScheduleClick({ scheduleName }));
    });

    it('should dispatch show window when is called', () => {
        const spy = jest.spyOn(backendService, 'onShowWindow');
        facade.showWindow();
        expect(spy).toHaveBeenCalled();
      });

    it('should resized the window', () => {
        const height = 500;
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.windowResize(height);
        expect(dispatch).toHaveBeenCalledWith(ChangeDialogHeight({height}));
    });

    it('should dispatch the action to select a filename', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        selectFileName.projector(state);
        facade.browseImportSchedule().subscribe(result => {
            expect(result).toBe('initial file name');
        });
        expect(dispatch).toHaveBeenCalled();
        expect(selectSpy).toHaveBeenCalled();
    });
});