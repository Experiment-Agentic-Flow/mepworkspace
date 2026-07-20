/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  SysqueSystemCategoryOptionsComponent,
  SystemOptionsReturnCodes,
} from './sysque-system-category-options.component';
import { SystemOptions } from '../models/system-options';
import { DxButtonComponent, DxSelectBoxComponent } from 'devextreme-angular';
import {
  ISystemCategoryOptionsFacade,
  SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { SysqueFrameModule } from '../../../../../shared/ui/src/lib/components/sysque-frame';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysQueCategoryOperationsResult, SysQueSystemsOperationsResult } from '../models/sysque-systems-operations';
import { AcrylicSurfaceService } from '../acrylic-surface/acrylic-surface.service';
import { AlertModule } from '../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus, IAlert } from '../../../../../shared/ui/src/lib/components/alert/alert-types';
import { SysqueElectricalState } from '../models/sysque-electrical-state';

describe('SysqueSystemCategoryOptionsComponent', () => {
  let component: SysqueSystemCategoryOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemCategoryOptionsComponent>;
  let mockAcrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
  let facade: ISystemCategoryOptionsFacade;
  let mockActivatedRoute: ActivatedRoute;

  // Constants
  const state: SysqueElectricalState = {
    selectedSystem: 'Test System',
    systemList: [
      {
        name: 'Test System',
        systemShape: 'Conduit',
        unitType: '',
        id: '',
        inVisibility: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ],
    categoryList: [],
    fittingList: [],
    selectedCategory: '',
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
    isLicenseValid: false,
  };
  const buttonLabel = GlobalConstants.CreateButton;
  const data = new SystemOptions();

  beforeEach(async () => {
    jest.clearAllMocks();

    Object.defineProperty(window, 'localStorage', {
      value: {
        removeItem: jest.fn(),
        setItem: jest.fn(),
        getItem: jest.fn(),
      },
      writable: true,
    });

    mockActivatedRoute = {
      data: of({ isCreateDialog: true, isSystemOperation: true }),
    } as unknown as jest.Mocked<ActivatedRoute>;

    mockAcrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    facade = {
      requestSystemOptions: jest
        .fn()
        .mockReturnValue(
          of({ returnCode: SystemOptionsReturnCodes.Success, systems: [] } as SysQueSystemsOperationsResult)
        ),
      getSystemState: jest.fn().mockReturnValue(state),
      updateSystemInfo: jest.fn(),
      closeWindow: jest.fn().mockReturnValue(of(true)),
      windowResize: jest.fn(),
      requestCategoryOptions: jest
        .fn()
        .mockReturnValue(
          of({ returnCode: CategoryOptionsReturnCodes.Success, categories: [] } as SysQueCategoryOperationsResult)
        ),
      updateStateService: jest.fn(),
    } as unknown as ISystemCategoryOptionsFacade;

    await TestBed.configureTestingModule({
      declarations: [
        SysqueSystemCategoryOptionsComponent,
        MockComponent(DxButtonComponent),
        MockComponent(DxSelectBoxComponent),
      ],
      imports: [CommonModule, SysqueFrameModule, FormsModule, AlertModule],
      providers: [
        { provide: SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN, useValue: facade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AcrylicSurfaceService, useValue: mockAcrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSystemCategoryOptionsComponent);
    component = fixture.componentInstance;

    // Set component properties
    component.componentTitle = 'Create System';
    data.buttonLabel = buttonLabel;
    component.data = data;

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should handle category creation scenario', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    jest.spyOn(localStorage, 'removeItem');
    jest.spyOn(localStorage, 'setItem');

    // Act
    component.notifyForUpdateCategoryList();

    // Assert
    expect(localStorage.removeItem).toHaveBeenCalled();
    expect(localStorage.setItem).toHaveBeenCalled();
  });

  it('should handle category renamed scenario', () => {
    // Arrange
    component.data.buttonLabel = 'SomeOtherButtonLabel';
    jest.spyOn(localStorage, 'removeItem');
    jest.spyOn(localStorage, 'setItem');

    // Act
    component.notifyForUpdateCategoryList();

    // Assert
    expect(localStorage.removeItem).toHaveBeenCalledWith(GlobalConstants.CATEGORY_RENAMED_SUCCESS);
    expect(localStorage.setItem).toHaveBeenCalledWith(GlobalConstants.CATEGORY_RENAMED_SUCCESS, 'true');
  });

  it('should set buttonLabel and componentTitle for create system operation', () => {
    // Arrange
    component.systemShape = 'Conduit';
    jest.spyOn(facade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: true, isSystemOperation: true });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.buttonLabel).toEqual(GlobalConstants.CreateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for rename system operation', () => {
    // Arrange
    component.systemShape = 'Conduit';
    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: true });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.buttonLabel).toEqual(GlobalConstants.ApplyButton);
    expect(component.componentTitle).toEqual(GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for create category operation', () => {
    // Arrange
    component.systemShape = 'Conduit';
    jest.spyOn(facade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: true, isSystemOperation: false });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.buttonLabel).toEqual(GlobalConstants.CreateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for rename category operation', () => {
    // Arrange
    component.systemShape = 'Conduit';
    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: false, isDuplicateOperation: false });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.buttonLabel).toEqual(GlobalConstants.ApplyButton);
    expect(component.componentTitle).toEqual(GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for duplicate system operation', () => {
    // Arrange
    component.systemShape = 'Conduit';
    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: false, isDuplicateOperation: true });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.buttonLabel).toEqual(GlobalConstants.DuplicateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG);
  });

  it('should call systemCategoryOptionsFacade.closeWindow', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'closeWindow');
    jest.spyOn(localStorage, 'getItem').mockReturnValue('false');

    // Act
    component.closeWindow();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should emit close event', () => {
    // Arrange
    const emitSpy = jest.spyOn(component.close, 'emit');
    jest.spyOn(localStorage, 'getItem').mockReturnValue('false');

    // Act
    component.closeWindow();

    // Assert
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should hide acrylic surface and remove ShowAcrylicSurface from localStorage if present', () => {
    // Arrange
    jest.spyOn(localStorage, 'getItem').mockReturnValue('true');

    // Act
    component.closeWindow();

    // Assert
    expect(mockAcrylicSurfaceService.hide).toHaveBeenCalled();
    expect(localStorage.removeItem).toHaveBeenCalledWith('ShowAcrylicSurface');
  });

  it('should disable create button and show alert if system name does not start with a letter', () => {
    // Arrange
    component.systemOrCategoryName = '123abc';
    jest.spyOn(component, 'showAlert');
    jest.spyOn(component, 'hideAlert');

    // Act
    component.validateCreateButton();

    // Assert
    expect(component.isCreateButtonDisabled).toBe(true);
    expect(component.showAlert).toHaveBeenCalled();
    expect(component.hideAlert).not.toHaveBeenCalled();
  });

  it('should enable create button and hide alert if system name starts with a letter', () => {
    // Arrange
    component.systemOrCategoryName = 'abc123';
    jest.spyOn(component, 'showAlert');
    jest.spyOn(component, 'hideAlert');

    // Act
    component.validateCreateButton();

    // Assert
    expect(component.isCreateButtonDisabled).toBe(false);
    expect(component.showAlert).not.toHaveBeenCalled();
    expect(component.hideAlert).toHaveBeenCalled();
  });

  it('should call validateCreateButton method when user input changes', () => {
    // Arrange
    jest.spyOn(component, 'validateCreateButton');

    // Act
    component.onUserInputChanged();

    // Assert
    expect(component.validateCreateButton).toHaveBeenCalled();
  });

  it('should set selectedCategory to the value of event.value.text if value.event is valid', () => {
    // Arrange
    const event = { value: { text: 'Conduit' } };

    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);

    // Act
    component.getSelectedValue(event);

    // Assert
    expect(component.systemShape).toBe('Conduit');
    expect(component.categoryIndex).toBe(0);
  });

  it('should set selectedCategory to empty string if value.event is not valid', () => {
    // Arrange
    const event = { value: null };

    jest.spyOn(component.categories, 'findIndex').mockReturnValue(-1);

    // Act
    component.getSelectedValue(event);

    // Assert
    expect(component.systemShape).toBe('');
    expect(component.categoryIndex).toBe(-1);
  });

  it('should call hideAlert when dismiss clicked', () => {
    // Arrange
    jest.spyOn(component, 'hideAlert');

    // Act
    component.onDismissClick();

    // Assert
    expect(component.hideAlert).toHaveBeenCalled();
  });

  it('should call showAlertSelection when selectedCategory is undefined', () => {
    // Arrange
    component.windowType = GlobalConstants.System;
    component.systemShape = undefined;
    jest.spyOn(component, 'showAlertSelection');

    // Act
    component.create();

    // Assert
    expect(component.showAlertSelection).toHaveBeenCalled();
  });

  it('should call requestSystemOptions when selectedCategory is defined', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    component.windowType = GlobalConstants.System;
    component.systemShape = 'Conduit';
    jest.spyOn(component, 'requestSystemOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestSystemOptions).toHaveBeenCalled();
  });

  it('should not call requestSystemOptions when selectedCategory is undefined', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    component.windowType = GlobalConstants.System;
    component.systemShape = undefined;
    jest.spyOn(component, 'requestSystemOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestSystemOptions).not.toHaveBeenCalled();
  });

  it('should call showAlertMessage when response is systemExists', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.SystemExists,
      systems: null,
    };
    const spy = jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    component.systemShape = 'Conduit';
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call closeWindow when response is not null and not systemExists', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: [],
    };
    const spy = jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    component.systemShape = 'Conduit';
    jest.spyOn(component, 'closeWindow');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call notifyForUpdateSystemList when response is Succes for Create', () => {
    // Arrange
    component.data.buttonLabel = 'Create';
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: [],
    };
    const spy = jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    component.systemShape = 'Conduit';
    jest.spyOn(component, 'notifyForUpdateSystemList');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.notifyForUpdateSystemList).toHaveBeenCalled();
  });

  it('should call notifyForUpdateSystemList when response is Succes for Apply', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: [],
    };
    const spy = jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    component.systemShape = 'Conduit';
    jest.spyOn(component, 'notifyForUpdateSystemList');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.notifyForUpdateSystemList).toHaveBeenCalled();
  });

  it('should call sendRequest with correct parameters when buttonLabel is "Create"', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    component.systemName = 'Test System';
    component.systemShape = 'Conduit';
    const spy = jest.spyOn(facade, 'requestSystemOptions');

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.CreateSystemRequestName,
      component.systemOrCategoryName,
      component.systemShape
    );
  });

  it('should call sendRequest with correct parameters when buttonLabel is "Apply"', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    component.systemName = 'Test System';
    component.oldSystemName = 'Old Test System';
    component.systemShape = 'Conduit';
    const spy = jest.spyOn(facade, 'requestSystemOptions');

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.RenameSystemRequestName,
      component.systemOrCategoryName,
      component.systemShape,
      component.oldSystemName
    );
  });

  it('should validate apply button and set system shape to Conduit and category index to 0', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);

    // Act
    component.validateApply();

    // Assert
    expect(component.categoryIndex).toBe(0);
  });

  it('should validate apply button and set system shape to empty and category index to -1', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(-1);

    // Act
    component.validateApply();

    // Assert
    expect(component.categoryIndex).toBe(-1);
  });

  it('should show alert on system exists', () => {
    // Arrange
    jest.spyOn(component, 'showAlert');
    component.showClose = true;
    component.alertStatus = AlertStatus.Success;
    component.alertMessage = '';

    // Act
    component.showAlertMessage(GlobalConstants.System + GlobalConstants.NameAlreadyExists);

    // Assert
    expect(component.showAlert).toHaveBeenCalled();
    expect(component.showClose).toBe(false);
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.alertMessage).toBe('System name already exists');
  });

  it('should call requestCategoryOptions with response Succeess for Category Create', () => {
    // Arrange
    component.systemOrCategoryName = 'Conduit';
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.Success,
      categories: [],
    };
    component.windowType = GlobalConstants.Category;
    component.data.buttonLabel = GlobalConstants.CreateButton;
    jest.spyOn(facade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'requestCategoryOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestCategoryOptions).toHaveBeenCalled();
  });

  it('should call requestCategoryOptions with response Succeess for Category Rename', () => {
    // Arrange
    component.systemOrCategoryName = 'Conduit';
    component.windowType = GlobalConstants.Category;
    component.data.buttonLabel = GlobalConstants.ApplyBtnClick;
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.Success,
      categories: [],
    };
    jest.spyOn(facade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'requestCategoryOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestCategoryOptions).toHaveBeenCalled();
  });

  it('should call requestCategoryOptions with response CategoryExists', () => {
    // Arrange
    component.windowType = GlobalConstants.Category;
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.CategoryExists,
      categories: null,
    };
    jest.spyOn(facade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith('Category' + GlobalConstants.NameAlreadyExists);
  });

  it('should call requestCategoryOptions with response GenericTab', () => {
    // Arrange
    component.systemOrCategoryName = 'Conduit';
    component.windowType = GlobalConstants.Category;
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.GenericTab);
  });

  it('should call requestCategoryOptions with response Error', () => {
    // Arrange
    component.windowType = GlobalConstants.Category;
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.Error,
      categories: null,
    };
    jest.spyOn(facade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.ErrorCategoryOptions);
  });

  it('should call duplicateSystem with response Success', () => {
    // Arrange
    component.systemShape = 'Conduit';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    component.oldSystemName = 'Old Test System';
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: [],
    };
    jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'notifyForUpdateSystemList');
    jest.spyOn(component, 'closeWindow');

    // Act
    component.create();

    // Assert
    expect(facade.requestSystemOptions).toHaveBeenCalledWith(
      GlobalConstants.DuplicateSystemRequestName,
      component.systemOrCategoryName,
      component.oldSystemName
    );
    expect(facade.updateSystemInfo).toHaveBeenCalled();
    expect(component.notifyForUpdateSystemList).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call duplicateSystem with response Failed', () => {
    // Arrange
    component.systemShape = 'Conduit';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Failed,
      systems: [],
    };
    jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.SystemError);
  });

  it('should call duplicateSystem with response SystemExists', () => {
    // Arrange
    component.systemShape = 'Conduit';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.SystemExists,
      systems: null,
    };
    jest.spyOn(facade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(component.windowType + GlobalConstants.NameAlreadyExists);
  });

  it('should return the correct alert object', () => {
    // Arrange
    component.alertMessage = 'Test message';
    component.alertStatus = AlertStatus.Info;
    component.alertName = 'Test title';
    component.showClose = true;

    const expectedAlert: IAlert = {
      message: 'Test message',
      type: AlertStatus.Info,
      title: 'Test title',
      isDismissable: true,
    };

    // Act & Assert
    expect(component.alert).toEqual(expectedAlert);
  });
});
