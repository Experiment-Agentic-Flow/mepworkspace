/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SpecificationSettingsFacade } from "./specification-settings-facade";
import { TestBed } from "@angular/core/testing";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { of } from "rxjs";

describe('SpecificationSettingsFacade', () => {
    let facade: SpecificationSettingsFacade;
    let backendService: BackendService;
   
    backendService = {} as BackendService;
    backendService.messageHandler = {} as any;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                SpecificationSettingsFacade,                
                {
                    provide: BackendService,
                    useClass: backendService,
                }
            ],
        });

        facade = new SpecificationSettingsFacade(backendService);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should close window', () => {
        backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
        const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
        facade.closeWindow();
        expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
    });

    it('should resize window', () => {
        const height = 500;
        backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
        const sendRequestSpy = jest.spyOn(backendService.messageHandler, "sendRequest");
        facade.windowResize(height);
        expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
    });

    it('should dispatch show window when is called', () => {
        backendService.onShowWindow = jest.fn();
        const spy = jest.spyOn(backendService, 'onShowWindow');
        facade.showWindow();
        expect(spy).toHaveBeenCalled();
    });
});