/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SystemOptionsFacade } from "./sysque-system-options-facade";
import { TestBed } from "@angular/core/testing";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { of } from "rxjs";
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from "@ngrx/store";
import { selectSystemInfo } from "../tool-belt.selector";
import { UpdateSystemInfoSuccess } from "../toolbelt.actions";
import { SystemInfo } from "libs/sysque/toolbelt/data-access/src/lib/domain/system-info";

describe('SystemOptionsFacade', () => {
    let facade: SystemOptionsFacade;
    let messageHandler: DotNetRequestMessageService;
    let localStorageService: LocalStorageService;
    let store: Store;
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequest = jest.fn().mockReturnValue(of('response'));
    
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
                    useClass: LocalStorageService,
                }
            ],
        });

        facade = new SystemOptionsFacade(messageHandler, localStorageService, store);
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
        jest.spyOn(messageHandler, "sendRequest").mockReturnValue(of(true));
        facade.closeWindow().subscribe(result => {
            expect(result).toBe(true);
        });
        expect(messageHandler.sendRequest).toHaveBeenCalledWith('OnCloseWindow', []);
    });

    it('should resize window', () => {
        const height = 500;
        const sendRequestSpy = jest.spyOn(messageHandler, "sendRequest");
        facade.windowResize(height);
        expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
    });

    it('should get localStorageUpdate$ when getLocalStorageUpdate is called', (done) => {
        const localStorageUpdate = 'test'; 

        facade.getLocalStorageUpdate().subscribe((result) => {
          expect(result).toEqual(localStorageUpdate);
          done();
        });
      });
      
      it('should get a localStorage item when getLocalStorageItem is called', () => {
        const key = 'testKey';
        const value = 'testValue';
      
        const result = facade.getLocalStorageItem(key);

        expect(result).toEqual(value);
      });

    it('should update system info', () => {
        const systemName = 'test1';
        const systemInfo: any[] = ['name', 'type', 'id', 'inVisibility'];
        const updatedSystemInfo: SystemInfo[] = [{
            name: systemInfo[0],
            type: systemInfo[1],
            id: systemInfo[2],
            inVisibility: systemInfo[3]
        }];
        const selectSpy = jest.spyOn(store, 'select').mockReturnValue(of(systemInfo));
        const dispatchSpy = jest.spyOn(store, 'dispatch');

        facade.updateSystemInfo(systemName);

        expect(selectSpy).toHaveBeenCalledWith(selectSystemInfo);
        expect(dispatchSpy).toHaveBeenCalledWith(UpdateSystemInfoSuccess({ systemInfo: updatedSystemInfo }));
    });
});