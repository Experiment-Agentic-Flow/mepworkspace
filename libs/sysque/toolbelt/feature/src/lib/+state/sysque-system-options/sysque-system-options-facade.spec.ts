/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SystemOptionsFacade } from "./sysque-system-options-facade";
import { TestBed } from "@angular/core/testing";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { of } from "rxjs";
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from "@ngrx/store";
import { SystemInfo } from "libs/sysque/toolbelt/data-access/src/lib/domain/system-info";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';

describe('SystemOptionsFacade', () => {
    let facade: SystemOptionsFacade;
    let messageHandler: DotNetRequestMessageService;
    let localStorageService: LocalStorageService;
    let store: Store;
    let backendService: BackendService;
    localStorageService = {} as LocalStorageService;
    localStorageService.getStorage = jest.fn().mockReturnValue('test');
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequest = jest.fn().mockReturnValue(of('response'));
    facade = {} as SystemOptionsFacade;
    localStorageService = {} as LocalStorageService;
    localStorageService.getStorage = jest.fn().mockReturnValue('test');   
    facade.getLocalStorageItem = jest.fn().mockReturnValue('test');
    facade.updateSystemInfo = jest.fn();
    facade.closeWindow = jest.fn().mockReturnValue(of(true));
    store = {} as Store;
    store.select = jest.fn().mockReturnValue(of(['test']));
    store.dispatch = jest.fn();
    backendService = {} as BackendService;
    backendService.onShowWindow = jest.fn();

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                SystemOptionsFacade,
                {
                    provide: DotNetRequestMessageService,
                    useValue: messageHandler,
                },
                {
                    provide: LocalStorageService,
                    useClass: localStorageService,
                },
                {
                    provide: BackendService,
                    useClass: backendService,
                }
            ],
        });

        facade = new SystemOptionsFacade(messageHandler, localStorageService, store, backendService);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should request system options Create', () => {
        const systemName = 'test1'
        const selectedCategory = 'test2'
        const selectSpy = jest.spyOn(messageHandler, "sendRequest")
        facade.requestSystemOptions('test', systemName, selectedCategory);
        expect(selectSpy).toHaveBeenCalledWith('test', [systemName, selectedCategory]);
    });

    it('should request system options Rename/Apply', () => {
        const systemName = 'test1';
        const selectedCategory = 'test2';
        const oldSystemName = 'oldTest';
        const selectSpy = jest.spyOn(messageHandler, "sendRequest");
        facade.requestSystemOptions('test', systemName, selectedCategory, oldSystemName);
        expect(selectSpy).toHaveBeenCalledWith('test', [systemName, oldSystemName, selectedCategory]);
    });

    it('should close window', () => {
        const sendRequestSpy = jest.spyOn(messageHandler, 'sendRequest');
        facade.closeWindow();
        expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
    });

    it('should resize window', () => {
        const height = 500;
        const sendRequestSpy = jest.spyOn(messageHandler, "sendRequest");
        facade.windowResize(height);
        expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
    });

    it('should update system info', () => {
        const systemName = 'testSystem';
        const data: SystemInfo[] = [
            {
                name: 'test1',
                type: 'test2',
                id: '1',
                inVisibility: 'test3',
            },
            {
                name: 'test3',
                type: 'test2',
                id: '2',
                inVisibility: 'test3',
            },
        ];
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.updateSystemInfo(systemName);
        expect(dispatch).toHaveBeenCalled();
    });

    it('should get a localStorage item when getLocalStorageItem is called', () => {
        const key = 'testKey';
        const value = 'test';

        const result = facade.getLocalStorageItem(key);
        expect(result).toEqual(value);
    });

    it('should dispatch show window when is called', () => {
        const spy = jest.spyOn(backendService, 'onShowWindow');
        facade.showWindow();
        expect(spy).toHaveBeenCalled();
    });
});