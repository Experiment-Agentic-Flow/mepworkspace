/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddNewSpecificationFacade } from "./add-new-specification-facade";
import { TestBed } from "@angular/core/testing";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { of } from "rxjs";

describe('AddNewSpecificationFacade', () => {
    let facade: AddNewSpecificationFacade;
    let backendService: BackendService;

    backendService = {} as BackendService;
    backendService.messageHandler = {} as any;
    backendService.changeDialogHeight = jest.fn();
    backendService.onCloseWindow = jest.fn();
    backendService.onShowWindow = jest.fn();
    backendService.addProject = jest.fn();

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                AddNewSpecificationFacade,                
                {
                    provide: BackendService,
                    useClass: backendService,
                }
            ],
        });

        facade = new AddNewSpecificationFacade(backendService);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should close window', () => {
        backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
        const sendRequestSpy = jest.spyOn(backendService, 'onCloseWindow');

        facade.closeWindow();

        expect(sendRequestSpy).toHaveBeenCalled();
    });

    it('should resize window', () => {
        const height = 500;
        const sendRequestSpy = jest.spyOn(backendService, "changeDialogHeight");

        facade.windowResize(height);

        expect(sendRequestSpy).toHaveBeenCalled();
    });

    it('should dispatch show window when is called', () => {
        backendService.onShowWindow = jest.fn();
        const spy = jest.spyOn(backendService, 'onShowWindow');

        facade.showWindow();
        
        expect(spy).toHaveBeenCalled();
    });

    it('should addProject be called', () => {
        const isRename: boolean = false;
        const newProjectName: string = 'newProjectName';
        const sendRequestSpy = jest.spyOn(backendService, "addProject");

        facade.addProject(isRename, newProjectName);

        expect(sendRequestSpy).toHaveBeenCalled();
    });
});