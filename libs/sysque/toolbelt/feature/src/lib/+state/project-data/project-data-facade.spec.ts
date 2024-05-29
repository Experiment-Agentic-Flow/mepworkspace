/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectDataService } from '../../../../../utils/src';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Param, ParamSize } from '../../components/add-family-information/add-family-information-types';
import { ProjectDataFacade } from './project-data-facade';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { AssignProjectDataReceiveController } from '../../receive-controllers/assign-project-data-receive-controller';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
describe('ProjectDataFacade', () => {
  let facade: ProjectDataFacade;
  let store: MockStore;
  let messageService: ReceiveMessageHandler;
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let projectDataServiceMock = <ProjectDataService>(<unknown>{
    readParametersFromDocument: jest.fn().mockReturnValue(true),
    onCloseWindow: jest.fn(),
    onShowWindow: jest.fn(),
    exportExcelClick: jest.fn(),
    importExcelClick: jest.fn(),
    changeDialogDimensions: jest.fn(),
    onModifyMenuItemClick: jest.fn(),

    messageHandler: {
      sendRequest: jest.fn(),
    },
  });

  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({ initialState: {} }),
        ProjectDataFacade,
        {
          provide: ReceiveMessageHandler,
          useValue: {
            registerController: jest.fn(() => new AssignProjectDataReceiveController(localStorageService)),
          },
        },
        { provide: ProjectDataService, useValue: projectDataServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
      ],
    });
    messageService = TestBed.inject(ReceiveMessageHandler);
    store = TestBed.inject(MockStore);
    facade = new ProjectDataFacade(projectDataServiceMock, localStorageService, messageService,store);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should read parameters from document', () => {
    const selectedCategory = 'testCategory';
    const mockParams: Param[] = [];
    jest.spyOn(projectDataServiceMock, 'readParametersFromDocument').mockReturnValue(of(mockParams));
    facade.readParametersFromDocument(selectedCategory).subscribe((params) => {
      expect(params).toEqual(mockParams);
    });

    expect(projectDataServiceMock.readParametersFromDocument).toHaveBeenCalledWith(selectedCategory);
  });

  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const value = 'test';
    localStorageService.getStorage = jest.fn().mockReturnValue('test');

    const result = facade.getStorage('testKey');
    expect(result).toEqual(value);
  });

  it('should call onCloseWindow method of backendService', () => {
    jest.spyOn(projectDataServiceMock, 'onCloseWindow');

    facade.closeWindow();

    expect(projectDataServiceMock.onCloseWindow).toHaveBeenCalled();
  });

  it('should call exportExcelClick method of projectDataService', () => {
    const paramSizes: ParamSize[] = [];
    const fileName = 'testFileName';

    jest.spyOn(projectDataServiceMock, 'exportExcelClick');

    facade.exportExcelClick(paramSizes, fileName);

    expect(projectDataServiceMock.exportExcelClick).toHaveBeenCalledWith(paramSizes, fileName);
  });

  it('should call importExcelClick method of projectDataService', () => {
    const paramSizes: ParamSize[] = [];
    jest.spyOn(projectDataServiceMock, 'importExcelClick');

    facade.importExcelClick(paramSizes);

    expect(projectDataServiceMock.importExcelClick).toHaveBeenCalledWith(paramSizes);
  });

  it('should change dialog dimensions', () => {
    const height = 500;
    const mockResponse = 'mock response';
    jest.spyOn(projectDataServiceMock, 'changeDialogDimensions').mockReturnValue(of(mockResponse));

    facade.changeDialogDimensions(height).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(projectDataServiceMock.changeDialogDimensions).toHaveBeenCalledWith(height);
  });
  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    facade.updateLocalStorage(key, value);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalled();
  });
  it('should call onCloseWindow method of projectDataService', () => {
    jest.spyOn(projectDataServiceMock, 'onCloseWindow');

    facade.closeWindow();

    expect(projectDataServiceMock.onCloseWindow).toHaveBeenCalled();
  });
  it('should call onCloseWindow method of projectDataService', () => {
    jest.spyOn(projectDataServiceMock, 'onCloseWindow');

    facade.closeWindow();

    expect(projectDataServiceMock.onCloseWindow).toHaveBeenCalled();
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';   
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    
    facade.sendPopupRoutingAction(route);

    expect(dispatchSpy).toHaveBeenCalled();
  });
});
