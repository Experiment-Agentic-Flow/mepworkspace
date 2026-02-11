/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CONVERT_OPTIONS_FACADE_TOKEN, IConvertOptionsFacade } from '../../../../../../data-access/src/lib/domain/facades-models/convert-options-facade-interface';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConvertOptionsComponent } from './convert-options.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { DxButtonComponent } from 'devextreme-angular';
import { ConvertSystemInfo } from '../../../models/convert-system-info';
import { ConvertOptionReturnCodes } from '../../../models/place-coupling-return-codes';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { GlobalConstants } from '../../../constants/global-constants';
import { ConvertOptionState } from '../../../models/convert-option-state';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { CommonModule } from '@angular/common';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { MatRadioModule } from '@angular/material/radio';
import { MockComponent } from 'ng-mocks';
import { AlertModule } from '../../../../../../../shared/ui/src/lib/components/alert';

describe('ConvertOptionsComponent', () => {
  let component: ConvertOptionsComponent;
  let fixture: ComponentFixture<ConvertOptionsComponent>;
  let facade: IConvertOptionsFacade;
  let mockActivatedRoute;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  const state: SysqueElectricalState = {
    systemList: [],
    categoryList: [
      { tabName: 'FieldFabConduit', tabType: 'FieldFabConduit', isCustomContent: 'false' }
    ],
    fittingList: [],
    selectedCategory: '',
    selectedSystem: '',
    checkBoxConfigs: [],
    isHangerNeeded: false,
    isCableTrayClearanceNeeded: false,
    showCategoryList: false,
    showAddFittingBtn: false,
    onlyFittingProcess: false,
    processingEnabled: undefined,
    showNonStandard: undefined,
    cableTrayNumberText: [],
    projectName: '',
    projectAndPanelName: [],
    wirefillSpec: '',
    panelName: '',
    releaseVersion: '',
    isLicenseValid: false
  }

  facade = {} as IConvertOptionsFacade;
  facade.changeHeight = jest.fn();
  facade.saveData = jest.fn();
  facade.updateRetainValue = jest.fn();
  facade.updateIsIgnoreValue = jest.fn();
  facade.getInitialData = jest.fn().mockReturnValue(of(new ConvertSystemInfo()));
  facade.closeWindow = jest.fn();
  facade.validateSelection = jest.fn().mockReturnValue(of(ConvertOptionReturnCodes.Success));
  facade.registerControllers = jest.fn();
  facade.updateLocalStorage = jest.fn();
  facade.updateCouplingAlignment = jest.fn();

  beforeEach(async () => {
    mockActivatedRoute = {
      data: of({}),
    };
    facade.getLocalStorage = jest.fn().mockReturnValue(state);
    
    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [ConvertOptionsComponent, SysqueAlertComponent, MockComponent(DxButtonComponent)],
      imports: [
        CommonModule,
        SysqueFrameModule,
        AlertModule,
        MatRadioModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [ 
        { provide: CONVERT_OPTIONS_FACADE_TOKEN, useValue: facade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConvertOptionsComponent);
    component = fixture.componentInstance;
    const data = new ConvertOptions();
    component.dockedState = new SysqueElectricalState();
    component.dockedState.categoryList = [
      { tabName: 'FieldFabConduit', tabType: 'FieldFabConduit', isCustomContent: 'false' }
    ];
    component.convertOptionState = new ConvertOptionState();
    data.systemName = 'My System';
    fixture.detectChanges();
  });

  it('should set componentTitle from route data', () => {
    // Arrange
    const testTitle = 'Test Title';
    mockActivatedRoute.data = of({ componentTitle: testTitle });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.componentTitle).toEqual(testTitle);
  });

  it('should create the component', () => {
    // Arrange
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);

    // Assert
    expect(component).toBeTruthy();
  });

  it('should show alert window', () => {
    // Act
    component.showAlert();

    // Assert
    expect(component.warningMessage).toBe('<span>' + GlobalConstants.WarningToAvoidLossOfCustomData + '</span>');
  });

  it('should get update retain checkbox state', () => {
    // Act
    component.onRetainValueChanged({ detail: true });
    jest.spyOn(facade, 'updateRetainValue');

    // Assert
    expect(component.isRetain).toBe(true);
  });

  it('should get update ignore checkbox state', () => {
    // Act
    component.onIgonreValueChanged({ detail: true });
    jest.spyOn(facade, 'updateRetainValue');

    // Assert
    expect(component.isIgnore).toBe(true);
  });

  it('should show button content as Place', () => {
    // Arrange
    fixture.detectChanges();
    component.componentTitle = GlobalConstants.CONVERT_OPTION_TITLE;

    // Act
    component.getButtonContent();

    // Assert
    expect(component.buttonContent).toBe(GlobalConstants.Place);
  });

  it('should initialize data', () => {
    // Arrange
    const convertSystemInfo = new ConvertSystemInfo();
    component.convertSystemInfo = new ConvertSystemInfo();
    component.convertSystemInfo.systemName = 'Test System';
    component.convertSystemInfo.isIgnoreChecked = true;
    (component.convertSystemInfo.isRetainChecked = false), (component.convertSystemInfo.showLabel = true);
    component.dockedState = new SysqueElectricalState();

    component.dockedState.selectedSystem = 'Test System';

    jest.spyOn(facade, 'getInitialData').mockReturnValue(of(convertSystemInfo));
    const setItemSpy = jest.spyOn(facade, 'updateLocalStorage');
    component.facade.updateLocalStorage(GlobalConstants.CONVERT_SYSTEM_RESPONSE, '');

    // Act
    component.initializeData();

    // Assert
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.CONVERT_SYSTEM_RESPONSE, '');

    component.facade.updateLocalStorage(GlobalConstants.PLACE_COUPLING_RESPONSE, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.PLACE_COUPLING_RESPONSE, '');

    component.facade.updateLocalStorage(GlobalConstants.MSG_TITLE, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, '');

    component.facade.updateLocalStorage(GlobalConstants.MSG_CONTENT, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, '');
  });

  it('should show the alert  message for not selected fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelection),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.SelectAtLeastOneFabConduit);
  });

  it('should show the alert  message for not supported fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoFittingSupport),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.FittingsDoNotSupportConvertSystem);
  });

  it('should show the alert  message for conduit type required fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.ConduitTypeRequired),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.FabConduitTypeNotAvailable);
  });

  it('should show the alert  message for no selection cabletray fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelectionCt),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.SelectAtLeastOneCableTray);
  });

  it('should show the alert  message for cableTray type required fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTrayTypeRequired),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.CableTrayTypeNotAvailable);
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.CableTraySizeNotFound);
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.Success),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual('');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.None),
    });

    // Act
    component.showAlertForConvertSystem(event);

    // Assert
    expect(component.msgcontent).toEqual('');
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.PLACE_COUPLING_RESPONSE,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch),
    });
    component.facade.updateLocalStorage(GlobalConstants.PLACE_COUPLING_RESPONSE, '');
    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue('test');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.msgcontent).toEqual(GlobalConstants.CableTraySizeNotFound);
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.PLACE_COUPLING_RESPONSE,
      newValue: JSON.stringify(''),
    });
    component.facade.updateLocalStorage(GlobalConstants.PLACE_COUPLING_RESPONSE, '');
    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue('test');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.msgcontent).toEqual('');
  });

  it('should update response for other cases', () => {
    // Arrange
    const response = {};
    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue('test');
    jest.spyOn(component, 'initializeData');

    // Act
    component.updateResponse(response);

    // Assert
    expect(component.initializeData).toHaveBeenCalled();
  });

  it('should update response for NoSelection', () => {
    // Arrange
    const response = ConvertOptionReturnCodes.NoSelection;
    const setItemSpy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(GlobalConstants.CONVERT_OPTION_TITLE);

    // Act
    component.updateResponse(response);

    // Assert
    expect(component.componentAlertTitle).toEqual(
      component.facade.getLocalStorage(GlobalConstants.CONVERT_OPTION_TITLE)
    );
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, component.componentAlertTitle);
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, 'Please Select at least one System.');
  });

  it('should update response for IsWireMeshAndClearance', () => {
    // Arrange
    const response = ConvertOptionReturnCodes.IsWireMeshAndClearance;
    const setItemSpy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(GlobalConstants.CONVERT_OPTION_TITLE);

    // Act
    component.updateResponse(response);

    // Assert
    expect(component.componentAlertTitle).toEqual(
      component.facade.getLocalStorage(GlobalConstants.CONVERT_OPTION_TITLE)
    );
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, component.componentAlertTitle);
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, GlobalConstants.SelectedStructureDoesNotSupport);
  });

  it('should update response for other cases', () => {
    // Arrange
    const response = 'other response';
    component.initializeData = jest.fn();

    // Act
    component.updateResponse(response);

    // Assert
    expect(component.initializeData).toHaveBeenCalled();
  });

  it('should get dockable variables', () => {
    // Arrange
    const state = new SysqueElectricalState();
    component.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
    component.facade.getLocalStorage = jest.fn().mockReturnValue(state);
    component.dockedState = state;
    (component.dockedState.selectedSystem = 'Test System'),
      (component.dockedState.cableTrayNumberText = [
        { value: 1, label: 'Left', isMetric: false },
        { value: 2, label: 'Right', isMetric: false },
      ]),
      (component.dockedState.checkBoxConfigs = [
        { label: 'C1', checked: true },
        { label: 'C2', checked: false },
      ]),
      (component.dockedState.isCableTrayClearanceNeeded = false),
      (component.dockedState.isHangerNeeded = true),
      (component.dockedState.onlyFittingProcess = false),
      (component.dockedState.projectAndPanelName = ['Project 1', 'Panel 2']),
      (component.dockedState.projectName = 'Project 1'),
      (component.dockedState.wirefillSpec = 'Spec 1'),
      (component.dockedState.selectedCategory = 'Category 1');

    // Act
    component.getDockableVariables();

    // Assert
    expect(component.convertOptionState.selectedSystem).toEqual('Test System');
    expect(component.convertOptionState.cableTrayNumberText).toEqual([
      { value: 1, label: 'Left', isMetric: false },
      { value: 2, label: 'Right', isMetric: false },
    ]);
    expect(component.convertOptionState.checkBoxConfigs).toEqual([
      { label: 'C1', checked: true },
      { label: 'C2', checked: false },
    ]);
    expect(component.convertOptionState.isCableTrayClearanceNeeded).toBe(false);
    expect(component.convertOptionState.isHangerNeeded).toBe(true);
    expect(component.convertOptionState.onlyFittingProcess).toBe(false);
    expect(component.convertOptionState.projectAndPanelName).toEqual(['Project 1', 'Panel 2']);
    expect(component.convertOptionState.projectName).toEqual('Project 1');
    expect(component.convertOptionState.wirefillSpec).toEqual('Spec 1');
    expect(component.convertOptionState.selectedCategory).toEqual('Category 1');
  });

  it('should save data', () => {
    // Arrange
    const convertSystemInfo = new ConvertSystemInfo();
    convertSystemInfo.systemName = 'Test System';
    convertSystemInfo.isIgnoreChecked = true;
    convertSystemInfo.isRetainChecked = false;
    convertSystemInfo.isCouplingAlignment = true;
    convertSystemInfo.showLabel = false;

    component.systemName = 'Test System';
    component.isIgnore = true;
    component.isRetain = false;
    component.selectedAlignment = GlobalConstants.AlignedCouplingButton;

    jest.spyOn(facade, 'saveData');
    jest.spyOn(facade, 'closeWindow');

    // Act
    component.saveData();

    // Assert
    expect(facade.saveData).toHaveBeenCalledWith(convertSystemInfo);
    expect(facade.closeWindow).toHaveBeenCalled();
  });

  it('should change alignment', () => {
    // Arrange
    const event = { value: GlobalConstants.AlignedCouplingButton };
    const spy = jest.spyOn(facade, 'updateCouplingAlignment');

    component.selectedAlignment = GlobalConstants.OptimizedCouplingButton;

    // Act
    component.alignmentChange(event);

    // Assert
    expect(component.selectedAlignment).toBe(GlobalConstants.AlignedCouplingButton);
    expect(spy).toHaveBeenCalledWith(true);
  });

   it('should hide acrylic surface if release version is smaller than 12.1', () => {
    // Arrange
    component.shouldHideAcrylicSurface = true;

    // Act
    component.closeWindow();

    // Assert
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should not hide acrylic surface if release version is greater or equal to 12.1', () => {
    // Arrange
    component.shouldHideAcrylicSurface = false;

    // Act
    component.closeWindow();

    // Assert
    expect(acrylicSurfaceService.hide).not.toHaveBeenCalled();
  });
});
