/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignProjectParameterValuesComponent } from './assign-project-parameter-values.component';
import { GlobalConstants } from '../../constants/global-constants';
import { PROJECT_DATA_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import {
  IFamilyInformationItem,
  Param,
  ParamSize,
  Parameters,
} from '../add-family-information/add-family-information-types';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxListModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from "../../../../../../shared/ui/src/lib/components/alert/alert-types";

describe('AssignProjectParameterValuesComponent', () => {
  let component: AssignProjectParameterValuesComponent;
  let fixture: ComponentFixture<AssignProjectParameterValuesComponent>;
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let messageService: ReceiveMessageHandler;
  const paramSizes: ParamSize[] = [
    {
      id: 'A',
      value: 'Text1',
    },
    {
      id: 'B',
      value: 'Text2',
    },
    {
      id: 'C',
      value: 'Text3',
    },
  ];
  const parameterList: Param[] = [
    {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'category',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: paramSizes,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    },
  ];

  const paramList: Parameters = {
    parameters: [
      {
        name: 'name',
        value: 'value',
        type: 'type',
        category: 'category',
        group: 'group',
        groupParameterUnder: 'groupParameterUnder',
        isInstance: 'isInstance',
        isShared: 'isShared',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
    ],
  };
  const item: IFamilyInformationItem = {
    descriptionInstance: '',
    descriptionType: '',
    id: '',
    isDefault: false,
    displayPosition: '',
    image: '',
    isDisabled: false,
    tooltipItems: [],
    name: 'dummyName',
    fittingType: '',
    connectors: '',
    shape: '',
    lengthTooltip: '',
    manufacturer: '',
    sizeRange: '1x2,2x3,3x4',
    serviceType: '',
    serviceTypeColor: '',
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
    depth: '',
    width: '',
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
    defaultFor: '',
    position: '',
    specId: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    systemName: '',
    isFromEdit: false,
    isFromDuplicate: false,
    electricalType: '',
    isClearence: false,
    partType: '',
    isWall: false,
    connectorCount: 0,
    lineWeight: '',
    linePattern: '',
    length: '',
    serviceTypes: [],
    supportDiscipline: '',
    pushParameters: '',
    parameters: undefined,
    csvName: '',
    centerRadius: '',
    height: '',
    material: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    isEquipment: false,
    jBoxType: '',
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
  const mockFacade = {
    getProjectParametersFromStorage: jest.fn().mockReturnValue(parameterList),
    getEditFamilyItem: jest.fn().mockReturnValue(parameterList),
    getFamilyInformationResponse: jest.fn().mockReturnValue(item),
    updateLocalStorage: jest.fn(),
    changeDialogDimensions: jest.fn(),
    importExcelClick: jest.fn(),
    closeWindow: jest.fn(),
    exportExcelClick: jest.fn(),
    updateAssignParametersSizesState: jest.fn(),
    getLocalProjectParametersFromStorage: jest.fn().mockReturnValue(paramList),
    getProjectParametersNeedToModify: jest.fn().mockReturnValue(parameterList[0]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssignProjectParameterValuesComponent],
      imports: [
        CommonModule,
        FormsModule,
        SysqueFrameModule,
        SysqueTextButtonModule,
        MockModule(DxListModule),
        AlertModule,
        MockModule(DxButtonModule),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: PROJECT_DATA_FACADE_TOKEN, useValue: mockFacade },
        { provide: LocalStorageService, useValue: mockLocalStorageService },
      ],
    }).compileComponents();
    messageService = TestBed.inject(ReceiveMessageHandler);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignProjectParameterValuesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update value on onParameterNameValueChange call', () => {
    const newValue = 'New Value';
    const item = { id: 'C', value: 'Text' };
    component.projectParameters = paramSizes;
    component.onParameterNameValueChange(newValue, item);
    expect(component.projectParameters[0].value).toBe('Text1');
  });

  it('should update single value on onParameterNameValueChange  call', () => {
    const newValue = 'New Value';
    const item = { id: 'C', value: 'Text11' };
    component.projectParameters = paramSizes;
    component.onParameterNameValueChange(newValue, item);
    expect(component.projectParameters[2].value).toBe('New Value');
  });

  it('should have correct importButtonValues', () => {
    const buttonValues = component.importButtonValues;
    jest.spyOn(mockFacade, 'importExcelClick');
    expect(buttonValues.name).toBe('Import from Excel');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
    expect(typeof buttonValues.click).toBe('function');
    expect(mockFacade.importExcelClick).not.toHaveBeenCalled();
  });

  it('should have correct exportButtonValues', () => {
    const buttonValues = component.exportButtonValues;
    jest.spyOn(mockFacade, 'exportExcelClick');
    expect(buttonValues.name).toBe('Export');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
    expect(typeof buttonValues.click).toBe('function');
    expect(mockFacade.exportExcelClick).not.toHaveBeenCalled();
  });

  it('should change dialog dimensions and set warningMessage when response is 1', () => {
    const event = {
      key: GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE,
      newValue: JSON.stringify({ response: 1 }),
      oldValue: null,
    };
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    component.storageEventListener(event as StorageEvent);
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(680);
    expect(component.warningMessage).toBe('Failed to import.');
  });

  it('should change dialog dimensions and set warningMessage when response is 2', () => {
    const event = {
      key: GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE,
      newValue: JSON.stringify({ response: 2 }),
      oldValue: null,
    };
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    component.storageEventListener(event as StorageEvent);
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(680);
    expect(component.warningMessage).toBe('Successfully exported dummyName.xls.');
  });

  it('should change dialog dimensions and set warningMessage when response is 3', () => {
    const event = {
      key: GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE,
      newValue: JSON.stringify({ response: 3 }),
      oldValue: null,
    };
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    component.storageEventListener(event as StorageEvent);
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(680);
    expect(component.warningMessage).toBe('Something went wrong. Please contact administrator.');
  });

  it('should update projectParameters when response is 4', () => {
    const event = {
      key: GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE,
      newValue: JSON.stringify({
        response: 4,
        paramSizes: [
          { Id: 'A', Value: 'Value A' },
          { Id: 'B', Value: 'Value B' },
        ],
      }),
      oldValue: null,
    };
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    component.storageEventListener(event as StorageEvent);
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(680);
    expect(component.warningMessage).toBe('Data added successfully');
    expect(component.projectParameters).toEqual([
      { id: 'A', value: 'Value A' },
      { id: 'B', value: 'Value B' },
    ]);
  });

  it('should update dialog dimensions, localStorage, and warningMessage on onDismissClick call', () => {
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    component.onDismissClick();
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(680);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
    expect(component.warningMessage).toBe('');
  });

  it('should update localStorage and close window on saveData call', () => {
    component.paramName = 'name';
    component.projectParameters = [{ id: '11', value: 'Size 11' }] as ParamSize[];
    const param: Param = {
      name: 'param1',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [{ id: '1', value: 'Size 1' }],
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };
    component.localParams = [param];
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getLocalProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [param] });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindowSpy = jest.spyOn(mockFacade, 'closeWindow');

    component.saveData();

    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS, {
      updatedProjectParameters: component.localParams,
      name: 'dummyName',
    });
    expect(getStorageSpy).toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
  });
  it('should initialize component properties correctly', () => {
    // Arrange
    const paramSizeList: ParamSize[] = [
      {
        id: '1x2',
        value: '',
      },
      {
        id: '2x3',
        value: '',
      },
      {
        id: '3x4',
        value: '',
      },
    ];
    const param: Param = {
      name: 'paramNew',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: paramSizeList,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };

    item.sizeRange = '1x2,2x3,3x4';
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue([{ updatedProjectParameters: [param], name: 'dummyName' }]);
      const result = {
        updatedProjectParameters: [{ name: 'paramName', lstSizes: [{ id: '1x2', value: '2' }] }],
      };
      jest.spyOn(mockFacade, 'getProjectParametersNeedToModify').mockReturnValue(param);
      jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
      jest.spyOn(mockFacade, 'getLocalProjectParametersFromStorage').mockReturnValue(result);
    const component = new AssignProjectParameterValuesComponent(
      mockFacade as any,
      messageService,
      mockLocalStorageService
    );

    // Act
    component.ngOnInit();

    // Assert
    expect(component.paramName).toBe('paramNew');
    expect(component.item).toEqual(item);
    expect(component.projectParameters).toEqual(paramSizeList);
  });

  it('should initialize component properties correctly is parameter size is not empty', () => {
    // Arrange
    const paramSizeList: ParamSize[] = [
      {
        id: '1x2',
        value: '2',
      },
      {
        id: '2x3',
        value: '3',
      },
      {
        id: '3x4',
        value: '4',
      },
    ];
    const param: Param = {
      name: 'paramNew',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: paramSizeList,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };

    item.sizeRange = '1x2,2x3,3x4';
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getLocalProjectParametersFromStorage')
      .mockReturnValue([{ updatedProjectParameters: [param], name: 'paramNew' }]);
    jest.spyOn(mockFacade, 'getEditFamilyItem').mockReturnValue([param]);
    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'getProjectParametersNeedToModify').mockReturnValue(param);
    const component = new AssignProjectParameterValuesComponent(
      mockFacade as any,
      messageService,
      mockLocalStorageService
    );

    // Act
    component.ngOnInit();

    // Assert
    expect(component.paramName).toBe('paramNew');
    expect(component.item).toEqual(item);
    expect(component.projectParameters).toEqual(paramSizeList);
  });

  it('should initialize component properties correctly is parameter size is empty', () => {
    // Arrange
    const paramSizeList: ParamSize[] = [
      {
        id: '1x2',
        value: '2',
      },
      {
        id: '2x3',
        value: '3',
      },
      {
        id: '3x4',
        value: '4',
      },
    ];
    const param: Param = {
      name: 'paramNew',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: paramSizeList,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };

    item.sizeRange = '';
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue([{ updatedProjectParameters: [param], name: 'dummyName' }]);
    jest.spyOn(mockFacade, 'getEditFamilyItem').mockReturnValue([param]);
    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);

    const component = new AssignProjectParameterValuesComponent(
      mockFacade as any,
      messageService,
      mockLocalStorageService
    );

    // Act
    component.ngOnInit();

    // Assert

    expect(component.isContainSizes).toBe(false);
  });

  it('should remove the storage event listener on ngOnDestroy', () => {
    const param: Param = {
      name: 'param1',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [{ id: '1', value: 'Size 1' }],
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [param], name: 'dummyName' });
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    const component = new AssignProjectParameterValuesComponent(
      mockFacade as any,
      messageService,
      mockLocalStorageService
    );

    component.ngOnDestroy();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should return correct alert object when alertStatus is Warning', () => {
    component.warningMessage = 'This is a warning';
    component.alertStatus = AlertStatus.Warning;
    const alert = component.alert;
    expect(alert).toEqual({
      message: 'This is a warning',
      type: AlertStatus.Warning,
      isDismissable: true,
    });
  });

  it('should return ODD_BACKGROUND_UNSELECTED for even index', () => {
    const index = 2;
    const result = component.getClassForRow(index);
    expect(result).toBe(GlobalConstants.ODD_BACKGROUND_UNSELECTED);
  });

  it('should return EVEN_BACKGROUND_UNSELECTED for odd index', () => {
    const index = 3;
    const result = component.getClassForRow(index);
    expect(result).toBe(GlobalConstants.EVEN_BACKGROUND_UNSELECTED);
  });

  it('should update all values when index is 0 in onParameterNameValueChange', () => {
    const newValue = 'New Value';
    const item = { id: 'A', value: 'Text' };
    component.projectParameters = paramSizes;
    component.onParameterNameValueChange(newValue, item);
    component.projectParameters.forEach(param => {
      expect(param.value).toBe(newValue);
    });
  });

  it('should have correct importButtonValues', () => {
    const buttonValues = component.importButtonValues;
    jest.spyOn(mockFacade, 'importExcelClick');
    expect(buttonValues.name).toBe('Import from Excel');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
    expect(buttonValues.imageSrc).toBe('assets/img/addCircle.png');
    expect(typeof buttonValues.click).toBe('function');
    buttonValues.click();
    expect(mockFacade.importExcelClick).toHaveBeenCalledWith(component.projectParameters);
  });

  it('should have correct exportButtonValues', () => {
    const buttonValues = component.exportButtonValues;
    jest.spyOn(mockFacade, 'exportExcelClick');
    expect(buttonValues.name).toBe('Export');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
    expect(buttonValues.imageSrc).toBe('assets/img/addCircle.png');
    expect(typeof buttonValues.click).toBe('function');
    buttonValues.click();
    expect(mockFacade.exportExcelClick).toHaveBeenCalledWith(component.projectParameters, component.item.name);
  });


});
