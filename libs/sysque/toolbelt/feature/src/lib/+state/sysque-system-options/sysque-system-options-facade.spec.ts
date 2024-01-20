/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { provideMockStore } from "@ngrx/store/testing";
import { SystemOptionsFacade } from "./sysque-system-options-facade";
import { TestBed } from "@angular/core/testing";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { of } from "rxjs";

describe('SystemOptionsFacade', () => {
    let facade: SystemOptionsFacade;
    let messageHandler: DotNetRequestMessageService;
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
                }],
        });

        facade = new SystemOptionsFacade(messageHandler);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should request system options without the old system name', () => {
        const systemName = 'test1'
        const selectedCategory = 'test2'
        const selectSpy = jest.spyOn(messageHandler, "sendRequest")
        facade.requestSystemOptions('test', systemName, selectedCategory);
        expect(selectSpy).toHaveBeenCalledWith('test', [systemName, selectedCategory]);
    });

    it('should request system options with the old system name', () => {
        const systemName = 'test11'
        const selectedCategory = 'test22'
        const oldSytemName = 'test33'
        const selectSpy = jest.spyOn(messageHandler, "sendRequest")
        facade.requestSystemOptions('test', systemName, selectedCategory, oldSytemName);
        expect(selectSpy).toHaveBeenCalledWith('test', [systemName, oldSytemName, selectedCategory]);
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
});
