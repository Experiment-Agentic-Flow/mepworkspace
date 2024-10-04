/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectDataService } from '../../../../../utils/src';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import {
  IFamilyInformationItem,
  Param,
  ParamSize,
} from '../../components/add-family-information/add-family-information-types';
import { ProjectDataFacade } from './project-data-facade';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProjectDataState } from './project-data-reducer';
import { ProjectDataParamInfo } from '../../models/add-project-data-params-info';
import {
  GetBuiltInGroupParameters,
  GetDefinitionGroupParameters,
  GetParamCategory,
  InitializeAddProjectParameters,
} from './project-data-action';
import {
  selectAddProjectParameterData,
  selectBuiltInProjectParameter,
  selectDefinitionGroupProjectParameter,
  selectParamCategories,
} from './project-data-selector';
import { ProjectParameterDataItems } from '../../models/add-project-parameter-items';
import { ParamCategory } from '../../models/add-project-parameter-category';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { ProjectParameterInfo } from '../../models/add-project-parameter-info';
import { AddProjectDataReceiveController } from '../../receive-controllers/add-project-parameter.receive-controller';
describe('ProjectDataFacade', () => {
  let facade: ProjectDataFacade;
  let store: MockStore<ProjectDataState>;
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
    addProjectParameter: jest.fn(),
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
            registerController: jest.fn(() => new AddProjectDataReceiveController(localStorageService)),
          },
        },
        { provide: ProjectDataService, useValue: projectDataServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
      ],
    });
    messageService = TestBed.inject(ReceiveMessageHandler);
    store = TestBed.inject(MockStore);
    facade = new ProjectDataFacade(projectDataServiceMock, localStorageService, messageService, store);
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
    jest.spyOn(projectDataServiceMock, 'changeDialogDimensions');

    facade.changeDialogDimensions(height);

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

  it('should get definition group parameters', () => {
    const mockParams: ProjectDataParamInfo[] = [];
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select').mockReturnValue(of(mockParams));

    facade.getDefinitionGroupParameters().subscribe((params) => {
      expect(params).toEqual(mockParams);
    });

    expect(store.dispatch).toHaveBeenCalledWith(GetDefinitionGroupParameters());
    expect(store.select).toHaveBeenCalledWith(selectDefinitionGroupProjectParameter);
  });

  it('should get built-in group parameters', () => {
    const mockParams: ProjectDataParamInfo[] = [];
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select').mockReturnValue(of(mockParams));

    facade.getBuiltInGroupParameters().subscribe((params) => {
      expect(params).toEqual(mockParams);
    });

    expect(store.dispatch).toHaveBeenCalledWith(GetBuiltInGroupParameters());
    expect(store.select).toHaveBeenCalledWith(selectBuiltInProjectParameter);
  });

  it('should initialize add project parameters from JSON', () => {
    const mockParams: ProjectParameterDataItems[] = [];
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select').mockReturnValue(of(mockParams));

    facade.initializeAddProjectParametersFromJson().subscribe((params) => {
      expect(params).toEqual(mockParams);
    });

    expect(store.dispatch).toHaveBeenCalledWith(InitializeAddProjectParameters());
    expect(store.select).toHaveBeenCalledWith(selectAddProjectParameterData);
  });

  it('should select param categories', () => {
    const mockCategories: ParamCategory[] = [];
    jest.spyOn(store, 'select').mockReturnValue(of(mockCategories));

    facade.selectParamCategories().subscribe((categories) => {
      expect(categories).toEqual(mockCategories);
    });

    expect(store.select).toHaveBeenCalledWith(selectParamCategories);
  });

  it('should get param categories', () => {
    const currentCategory = 'testCategory';
    const mockCategories: ParamCategory[] = [];
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select').mockReturnValue(of(mockCategories));

    facade.getParamCategories(currentCategory).subscribe((categories) => {
      expect(categories).toEqual(mockCategories);
    });

    expect(store.dispatch).toHaveBeenCalledWith(GetParamCategory({ currentCategory }));
    expect(store.select).toHaveBeenCalledWith(selectParamCategories);
  });

  it('should get project parameters from storage', () => {
    const mockParams: Param[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockParams);

    const result = facade.getProjectParametersFromStorage();

    expect(result).toEqual(mockParams);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS);
  });

  it('should get the edit family item from storage', () => {
    const mockParams: Param[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockParams);

    const result = facade.getEditFamilyItem();

    expect(result).toEqual(mockParams);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM);
  });
  
  it('should get the family information response from storage', () => {
    const mockResponse: IFamilyInformationItem = {
      isFromEdit: false,
      isFromDuplicate: false,
      systemName: '',
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      material: '',
      csvName: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      jBoxType: '',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      centerRadius: '',
      depth: '',
      width: '',
      height: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      pdfLocation: '',
      isUpgradeFieldFabBend: false,
      takeUp: '',
      extraField: '',
      familyCategoryName: '',
      leadOutLength: '',
      guid: '',
      model: '',
      nominalSize: '',
      userCustomFamilyID: '',
      isFromAdd: false
    };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockResponse);

    const result = facade.getFamilyInformationResponse();

    expect(result).toEqual(mockResponse);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_ITEM);
  });

  it('should call addProjectParameter method of projectDataService', () => {
    const projectParameterInfo: ProjectParameterInfo = {
      projectParameterName: '',
      categorySet: '',
      parameterCategory: '',
      parameterGroup: '',
      grouping: '',
      isShared: false
    };
    jest.spyOn(projectDataServiceMock, 'addProjectParameter');
  
    facade.addProjectParameter(projectParameterInfo);
  
    expect(projectDataServiceMock.addProjectParameter).toHaveBeenCalledWith(projectParameterInfo);
  });

  it('should get local storage for partial save', () => {
    const mockParams: Param[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockParams);

    const result = facade.getLocalStorageForPartialSave();

    expect(result).toEqual(mockParams);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS);
  });

  it('should check if project data is partially saved', () => {
    const isPartialSaved = true;
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(isPartialSaved);

    const result = facade.checkIfProjectDataIsPartialSaved();

    expect(result).toEqual(isPartialSaved);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.IS_PROJECT_DATA_PARTIAL_SAVED);
  });

  it('should get add project parameter response from storage', () => {
    const mockParams: Param[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockParams);

    const result = facade.getAddProjectParameterResponse();

    expect(result).toEqual(mockParams);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE);
  });

  it('should get project parameters need to modify from storage', () => {
    const mockParam: Param = {
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(mockParam);

    const result = facade.getProjectParametersNeedToModify();

    expect(result).toEqual(mockParam);
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAM_TO_MODIFY);
  });
});
