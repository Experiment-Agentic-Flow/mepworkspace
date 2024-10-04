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
import { DxButtonModule, DxSelectBoxModule } from 'devextreme-angular';
import {
  ISystemCategoryOptionsFacade,
  SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';
import { SysqueFrameModule } from '../../../../../shared/ui/src/lib/components/sysque-frame';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SysQueCategoryOperationsResult, SysQueSystemsOperationsResult } from '../models/sysque-systems-operations';
import { AcrylicSurfaceService } from '../acrylic-surface/acrylic-surface.service';
import { AlertModule } from '../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('SysqueSystemCategoryOptionsComponent', () => {
  let component: SysqueSystemCategoryOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemCategoryOptionsComponent>;
  let mockAcrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
  let mockActivatedRoute;
  const buttonLabel = 'button label';
  let systemFacade: ISystemCategoryOptionsFacade;
  systemFacade = {} as ISystemCategoryOptionsFacade;
  systemFacade.requestSystemOptions = jest.fn().mockReturnValue(of('test'));
  systemFacade.getSystemState = jest.fn().mockReturnValue('test');
  systemFacade.updateSystemInfo = jest.fn();
  systemFacade.closeWindow = jest.fn().mockReturnValue(of(true));
  systemFacade.windowResize = jest.fn();
  systemFacade.requestCategoryOptions = jest.fn().mockReturnValue(of('test'));

  beforeEach(async () => {
    mockActivatedRoute = {
      data: of({ isCreateDialog: true, isSystemOperation: true }),
    };
    mockAcrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemCategoryOptionsComponent],
      imports: [
        CommonModule,
        SysqueFrameModule,
        FormsModule,
        AlertModule,
        MockModule(DxButtonModule),
        MockModule(DxSelectBoxModule),
      ],     
       providers: [
        { provide: SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN, useValue: systemFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AcrylicSurfaceService, useValue: mockAcrylicSurfaceService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSystemCategoryOptionsComponent);
    component = fixture.componentInstance;
    component.componentTitle = 'Create System';
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    component.data = data;
    Object.defineProperty(window, 'localStorage', {
      value: {
        removeItem: jest.fn(),
        setItem: jest.fn(),
        getItem: jest.fn()
      },
      writable: true,
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should handle category creation scenario', () => {
    jest.spyOn(localStorage, 'removeItem');
    jest.spyOn(localStorage, 'setItem');
    component.data.buttonLabel = GlobalConstants.CreateButton;

    component.notifyForUpdateCategoryList();

    expect(localStorage.removeItem).toHaveBeenCalled();
    expect(localStorage.setItem).toHaveBeenCalled();
  });

  it('should handle category renamed scenario', () => {
    jest.spyOn(localStorage, 'removeItem');
    jest.spyOn(localStorage, 'setItem');
    component.data.buttonLabel = 'SomeOtherButtonLabel';

    component.notifyForUpdateCategoryList();

    expect(localStorage.removeItem).toHaveBeenCalledWith(GlobalConstants.CATEGORY_RENAMED_SUCCESS);
    expect(localStorage.setItem).toHaveBeenCalledWith(GlobalConstants.CATEGORY_RENAMED_SUCCESS, 'true');
  });

  it('should set buttonLabel and componentTitle for create system operation', () => {
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: true, isSystemOperation: true });
    component.ngOnInit();
    expect(component.data.buttonLabel).toEqual(GlobalConstants.CreateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for rename system operation', () => {
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: true });
    component.ngOnInit();
    expect(component.data.buttonLabel).toEqual(GlobalConstants.ApplyButton);
    expect(component.componentTitle).toEqual(GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for create category operation', () => {
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: true, isSystemOperation: false });
    component.ngOnInit();
    expect(component.data.buttonLabel).toEqual(GlobalConstants.CreateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for rename category operation', () => {
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: false, isDuplicateOperation: false });
    component.ngOnInit();
    expect(component.data.buttonLabel).toEqual(GlobalConstants.ApplyButton);
    expect(component.componentTitle).toEqual(GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);
  });

  it('should set buttonLabel and componentTitle for duplicate system operation', () => {
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
    mockActivatedRoute.data = of({ isCreateDialog: false, isSystemOperation: false, isDuplicateOperation: true });
    component.ngOnInit();
    expect(component.data.buttonLabel).toEqual(GlobalConstants.DuplicateButton);
    expect(component.componentTitle).toEqual(GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG);
  });

  it('should call systemCategoryOptionsFacade.closeWindow', () => {
    const spy = jest.spyOn(systemFacade, 'closeWindow');
    jest.spyOn(localStorage, 'getItem').mockReturnValue('false');
    component.closeWindow();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit close event', () => {
    const emitSpy = jest.spyOn(component.close, 'emit');
    jest.spyOn(localStorage, 'getItem').mockReturnValue('false');
    component.closeWindow();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should hide acrylic surface and remove ShowAcrylicSurface from localStorage if present', () => {
    jest.spyOn(localStorage, 'getItem').mockReturnValue('true');

    component.closeWindow();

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

  it('should set selectedCategory to the value of event.value.text', () => {
    // Arrange
    const event = { value: { text: 'Test Category' } };

    // Act
    component.getSelectedVal(event);

    // Assert
    expect(component.selectedCategory).toBe('Test Category');
  });

  it('should call showAlertSelection when selectedCategory is undefined', () => {
    // Arrange
    component.windowType = GlobalConstants.System;
    component.selectedCategory = undefined;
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
    component.selectedCategory = 'Test Category';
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
    component.selectedCategory = undefined;
    jest.spyOn(component, 'requestSystemOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestSystemOptions).not.toHaveBeenCalled();
  });

  it('should call showAlertMessage when response is systemExists', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.CreateButton;
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.SystemExists,
      systems: null
    };
    const spy = jest
      .spyOn(systemFacade, 'requestSystemOptions')
      .mockReturnValue(of(result));
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call closeWindow when response is not null and not systemExists', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: []
    };
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    component.selectedCategory = 'Test Category';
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
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: []
    };
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    component.selectedCategory = 'Test Category';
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
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: []
    };
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    component.selectedCategory = 'Test Category';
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
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions');

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.CreateSystemRequestName,
      component.systemOrCategoryName,
      component.selectedCategory
    );
  });

  it('should call sendRequest with correct parameters when buttonLabel is "Apply"', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    component.systemName = 'Test System';
    component.oldSystemName = 'Old Test System';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions');

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.RenameSystemRequestName,
      component.systemOrCategoryName,
      component.selectedCategory,
      component.oldSystemName
    );
  });

  it('should validate apply button and set disabled to true when selectedCategory is found in categories', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    component.selectedCategory = 'Test Category';
    jest.spyOn(systemFacade, 'getSystemState');
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);

    // Act
    component.validateApply();

    // Assert
    expect(component.categoryIndex).toBe(0);
    expect(component.disabled).toBe(true);
  });

  it('should validate apply button and set disabled to false when selectedCategory is not found in categories', () => {
    // Arrange
    component.data.buttonLabel = GlobalConstants.ApplyButton;
    component.selectedCategory = 'Test Category';
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(-1);

    // Act
    component.validateApply();

    // Assert
    expect(component.categoryIndex).toBe(-1);
    expect(component.disabled).toBe(false);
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
    component.systemOrCategoryName = 'Test Category';
    const result: SysQueCategoryOperationsResult  = {
      returnCode: CategoryOptionsReturnCodes.Success,
      categories: []
    };
    component.windowType = GlobalConstants.Category;
    component.data.buttonLabel = GlobalConstants.CreateButton;
    jest.spyOn(systemFacade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'requestCategoryOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestCategoryOptions).toHaveBeenCalled();
  });

  it('should call requestCategoryOptions with response Succeess for Category Rename', () => {
    // Arrange
    component.systemOrCategoryName = 'Test Category';
    component.windowType = GlobalConstants.Category;
    component.data.buttonLabel = GlobalConstants.ApplyBtnClick;
    const result: SysQueCategoryOperationsResult  = {
      returnCode: CategoryOptionsReturnCodes.Success,
      categories: []
    };
    jest.spyOn(systemFacade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'requestCategoryOptions');

    // Act
    component.create();

    // Assert
    expect(component.requestCategoryOptions).toHaveBeenCalled();
  });

  it('should call requestCategoryOptions with response CategoryExists', () => {
    // Arrange
    component.windowType = GlobalConstants.Category;
    const result: SysQueCategoryOperationsResult  = {
      returnCode: CategoryOptionsReturnCodes.CategoryExists,
      categories: null
    };
    jest.spyOn(systemFacade, 'requestCategoryOptions').mockReturnValue(of(result));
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
    const result: SysQueCategoryOperationsResult  = {
      returnCode: CategoryOptionsReturnCodes.Error,
      categories: null
    };
    jest.spyOn(systemFacade, 'requestCategoryOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    // Act
    component.create();

    // Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.ErrorCategoryOptions);
  });

  it('should call duplicateSystem with response Success', () => {
    component.selectedCategory = 'Test Category';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    component.oldSystemName = 'Old Test System';
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: []
    };
    jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'notifyForUpdateSystemList');
    jest.spyOn(component, 'closeWindow');

    component.create();

    expect(systemFacade.requestSystemOptions).toHaveBeenCalledWith(
      GlobalConstants.DuplicateSystemRequestName,
      component.systemOrCategoryName,
      component.oldSystemName
    );
    expect(systemFacade.updateSystemInfo).toHaveBeenCalled();
    expect(component.notifyForUpdateSystemList).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call duplicateSystem with response Failed', () => {
    component.selectedCategory = 'Test Category';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.Failed,
      systems: []
    };
    jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    component.create();

    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.SystemError);
  });

  it('should call duplicateSystem with response SystemExists', () => {
    component.selectedCategory = 'Test Category';
    component.windowType = GlobalConstants.System;
    component.data.buttonLabel = GlobalConstants.DuplicateButton;
    component.systemOrCategoryName = 'Test System';
    const result: SysQueSystemsOperationsResult  = {
      returnCode: SystemOptionsReturnCodes.SystemExists,
      systems: null
    };
    jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(result));
    jest.spyOn(component, 'showAlertMessage');

    component.create();

    expect(component.showAlertMessage).toHaveBeenCalledWith(component.windowType + GlobalConstants.NameAlreadyExists);
  });
});
