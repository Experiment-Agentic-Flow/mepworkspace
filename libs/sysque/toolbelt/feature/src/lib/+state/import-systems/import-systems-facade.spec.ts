/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportSystemsFacade } from './import-systems-facade';
import { TestBed } from '@angular/core/testing';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

describe('ImportSystemsFacade', () => {
  let facade: ImportSystemsFacade;
  let backendService: BackendService;
  let localStorageService: LocalStorageService;

  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  backendService.changeDialogDimensions = jest.fn();
  backendService.onCloseWindow = jest.fn().mockReturnValue(of(true));

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn();

  const systems: string[] = ['system1', 'system2', 'system3'];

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
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService, 'onCloseWindow');

    facade.closeWindow();

    expect(sendRequestSpy).toHaveBeenCalled();
  });

  it('should resize window', () => {
    const height = 500;
    const width = 500;
    const sendRequestSpy = jest.spyOn(backendService, 'changeDialogDimensions');

    facade.windowResize(height, width);

    expect(sendRequestSpy).toHaveBeenCalled();
  });

  it('should get all import systems', (done) => {
    const filePath = 'file-path';
    const systems = ['system1', 'system2', 'system3'];
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(systems));
    const result = facade.getAllImportSystems(filePath);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetAllImportSystems, [filePath]);
    result.subscribe({
      next: (value) => {
        expect(value).toEqual(systems);
        done();
      },
      error: done,
    });
  });

  it('should get all systems from configuration', (done) => {
    const systems = ['system1', 'system2', 'system3'];
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(systems));

    facade.getSystemsFromConfiguration().subscribe((result) => {
      expect(spy).toHaveBeenCalledWith(GlobalConstants.GetSystemsFromConfiguration);
      expect(result).toEqual(systems);
      done();
    });
  });

  it('should get file path for import systems', () => {
    const filePath = 'file-path';
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(filePath);

    const result = facade.getLocalStorageForImportSystemsFile();

    expect(spy).toHaveBeenCalledWith(GlobalConstants.IMPORT_SYSTEMS_FILE);
    expect(result).toEqual(filePath);
  });

  it('should import systems', (done) => {
    const dictionary = { system1: 'system1', system2: 'system2', system3: 'system3' };
    const filePath = 'file-path';
    const spy = jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(SystemManagerExportReturnCodes.Success));
    facade.importSystemsLogic(dictionary, filePath).subscribe({
      next: (result) => {
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ImportSystemsLogic, [dictionary, filePath]);
        expect(result).toEqual(SystemManagerExportReturnCodes.Success);
        done();
      },
      error: done,
    });
  });
});
