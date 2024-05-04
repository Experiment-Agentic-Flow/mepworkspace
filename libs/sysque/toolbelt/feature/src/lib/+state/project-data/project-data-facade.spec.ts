/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BackendService } from '../../../../../utils/src';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Param } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ProjectDataFacade } from './project-data-facade';
describe('ProjectDataFacade', () => {
  let facade: ProjectDataFacade;
  let localStorageService: LocalStorageService;
  let backendServiceMock = <BackendService>(<unknown>{
    readParametersFromDocument: jest.fn().mockReturnValue(true),
    onCloseWindow: jest.fn(),
    onShowWindow: jest.fn(),
    messageHandler: {
      sendRequest: jest.fn(),
    },
  });

  localStorageService = {} as LocalStorageService;
  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        facade,
        {
          provide: LocalStorageService,
          useClass: localStorageService,
        },
        {
          provide: BackendService,
          useClass: backendServiceMock,
        },
      ],
    });

    facade = new ProjectDataFacade(backendServiceMock, localStorageService);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should read parameters from document', () => {
    const selectedCategory = 'testCategory';
    const mockParams: Param[] = [];
    jest.spyOn(backendServiceMock, 'readParametersFromDocument').mockReturnValue(of(mockParams));
    facade.readParametersFromDocument(selectedCategory).subscribe((params) => {
      expect(params).toEqual(mockParams);
    });

    expect(backendServiceMock.readParametersFromDocument).toHaveBeenCalledWith(selectedCategory);
  });

  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const value = 'test';
    localStorageService.getStorage = jest.fn().mockReturnValue('test');

    const result = facade.getStorage('testKey');
    expect(result).toEqual(value);
  });

  it('should call onCloseWindow method of backendService', () => {
    jest.spyOn(backendServiceMock, 'onCloseWindow');

    facade.closeWindow();

    expect(backendServiceMock.onCloseWindow).toHaveBeenCalled();
  });

  it('should call onShowWindow method of backendService', () => {
    jest.spyOn(backendServiceMock, 'onShowWindow');

    facade.showWindow();

    expect(backendServiceMock.onShowWindow).toHaveBeenCalled();
  });
});
