/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportSystemsFacade } from "./import-systems-facade";
import { TestBed } from "@angular/core/testing";
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { of } from "rxjs";
import { GlobalConstants } from "../../constants/global-constants";
import { SystemDef } from "../../../../../data-access/src/lib/domain/system-def";
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

describe('ImportSystemsFacade', () => {
    let facade: ImportSystemsFacade;
    let backendService: BackendService;
    let localStorageService: LocalStorageService;

    backendService = {} as BackendService;
    backendService.messageHandler = {} as any;
    backendService.changeHeightAndWidth = jest.fn();
    backendService.onCloseWindow = jest.fn();
    backendService.onShowWindow = jest.fn();

    localStorageService = {} as LocalStorageService;
    localStorageService.getStorage = jest.fn();

    const systems: SystemDef[] = [
        {
            name: "System 1",
            unit: "",
            id: "",
            systemShape: "",
            systemUniqueId: "",
            hangerDisabledFor: "",
            isClearence: "",
            fittings: [],
            newName: 'New System 1',
            errorMessage: ''
        },
        {
            name: "System 2",
            unit: "",
            id: "",
            systemShape: "",
            systemUniqueId: "",
            hangerDisabledFor: "",
            isClearence: "",
            fittings: [],
            newName: 'New System 2',
            errorMessage: ''
        }
    ];

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                ImportSystemsFacade,                
                { provide: BackendService, useClass: backendService },
                { provide: LocalStorageService, useClass: localStorageService },
            ],
        });

        facade = new ImportSystemsFacade(backendService, localStorageService);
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
        const width = 500;
        const sendRequestSpy = jest.spyOn(backendService, 'changeHeightAndWidth');

        facade.windowResize(height, width);

        expect(sendRequestSpy).toHaveBeenCalled();
    });

    it('should dispatch show window when is called', () => {
        backendService.onShowWindow = jest.fn();
        const spy = jest.spyOn(backendService, 'onShowWindow');

        facade.showWindow();
        
        expect(spy).toHaveBeenCalled();
    });

    it('should get all import systems', () => {
        const filePath = 'file-path';
        const spy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(systems);

        const result = facade.getAllImportSystems(filePath);

        expect(spy).toHaveBeenCalledWith(GlobalConstants.GetAllImportSystems, [filePath]);
        expect(result).toEqual(systems);
    });

    it('should get all systems from configuration', () => {
        const spy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(systems);

        const result = facade.getSystemsFromConfiguration();

        expect(spy).toHaveBeenCalledWith(GlobalConstants.GetSystemsFromConfiguration);
        expect(result).toEqual(systems);
    });

    it('should get file path for import systems', () => {
        const filePath = 'file-path';
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(filePath);

        const result = facade.getLocalStorageForImportSystemsFile();

        expect(spy).toHaveBeenCalledWith(GlobalConstants.IMPORT_SYSTEMS_FILE);
        expect(result).toEqual(filePath);
    });

    it('should import systems', () => {
        const filePath = 'file-path';
        const spy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(SystemManagerExportReturnCodes.Success);

        const result = facade.importSystemsLogic(systems, filePath);

        expect(spy).toHaveBeenCalledWith(GlobalConstants.ImportSystemsLogic, [systems, filePath]);
        expect(result).toEqual(SystemManagerExportReturnCodes.Success);
    });
});