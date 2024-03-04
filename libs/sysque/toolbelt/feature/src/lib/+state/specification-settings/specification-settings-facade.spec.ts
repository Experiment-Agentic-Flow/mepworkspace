/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SpecificationSettingsFacade } from "./specification-settings-facade";
import { TestBed } from "@angular/core/testing";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { of } from "rxjs";
import { MockStore } from "@ngrx/store/testing";
import { sendPopupRoutingAction } from "../toolbelt.actions";
import { ProjectList } from "../../models/paneldata-info";

describe('SpecificationSettingsFacade', () => {
    let facade: SpecificationSettingsFacade;
    let backendService: BackendService;
    let store: MockStore;
   
    backendService = {} as BackendService;
    backendService.messageHandler = {} as any;
    backendService.getProjectsList = jest.fn().mockReturnValue([{ id: 1, project_Name: 'test' }]);
    store = {} as MockStore;
    store.dispatch = jest.fn();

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

        facade = new SpecificationSettingsFacade(store, backendService);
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

    it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
        const route = 'testRoute';
        const width = 100;
        const height = 100;
        const dispatchSpy = jest.spyOn(store, 'dispatch');
    
        facade.sendPopupRoutingAction(route, width, height);
    
        expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
    });

    it('should return projects list', () => {
        const projectsMock: ProjectList[] = [{ id: 1, project_Name: 'test'}]

        const result = facade.getProjectsList();

        expect(result).toEqual(projectsMock);
    });

    it('should dispatch GetProjectsList when updateProjectList is called', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');

        facade.updateProjectList();

        expect(dispatchSpy).toHaveBeenCalled();
    });
});