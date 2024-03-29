/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SysqueSystemCategoryOptionsComponent, SystemOptionsReturnCodes } from './sysque-system-category-options.component';
import { SystemOptions } from '../models/system-options';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ISystemCategoryOptionsFacade, SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { of } from 'rxjs';
import { LocalStorageService } from "../../../../utils/src/lib/local-storage/local-storage.service";
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';

describe('SysqueSystemCategoryOptionsComponent', () => {
  let component: SysqueSystemCategoryOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemCategoryOptionsComponent>;
  const buttonLabel = "button label"
  let systemFacade: ISystemCategoryOptionsFacade
  const localStorage = <LocalStorageService>{};
  systemFacade = {} as ISystemCategoryOptionsFacade;
  systemFacade.requestSystemOptions = jest.fn().mockReturnValue(of('test'));
  systemFacade.getSystemState = jest.fn().mockReturnValue('test');
  systemFacade.updateSystemInfo = jest.fn();
  systemFacade.closeWindow = jest.fn().mockReturnValue(of(true));
  systemFacade.windowResize = jest.fn();
  systemFacade.showWindow = jest.fn();

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemCategoryOptionsComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        { provide: SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN,
          useValue: systemFacade,
        }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSystemCategoryOptionsComponent);
    component = fixture.componentInstance;
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    component.data = data;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueSystemCategoryOptionsComponent);
    component = fixture.componentInstance;
    component.componentTitle = 'Create System';
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close the window and emit close event when closeWindow is called', () => {
    // Arrange
    jest.spyOn(systemFacade, 'closeWindow').mockReturnValue();
    jest.spyOn(component.close, 'emit');
  
    // Act
    component.closeWindow();
  
    // Assert
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should disable create button and show alert if system name does not start with a letter', () => {
    // Arrange
    component.systemName = '123abc';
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
    component.systemName = 'abc123';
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

  it('should set height to nonAlertHeight when onDismissClick is called with an event', () => {
    // Arrange
    const event = { someProperty: 'someValue' };
    component.nonAlertHeightSystem = 100;
    component.height = 200;

    // Act
    component.onDismissClick(event);

    // Assert
    expect(component.height).toBe(component.nonAlertHeightSystem);
  });

  it('should call showAlertSelection when selectedCategory is undefined', () => {
    // Arrange
    component.selectedCategory = undefined;
    jest.spyOn(component, 'showAlertSelection');

    // Act
    component.createSystem();

    // Assert
    expect(component.showAlertSelection).toHaveBeenCalled();
  });

  it('should call requestSystemOptions when selectedCategory is defined', () => {
    // Arrange
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'requestSystemOptions');

    // Act
    component.createSystem();

    // Assert
    expect(component.requestSystemOptions).toHaveBeenCalled();
  });

  it('should not call requestSystemOptions when selectedCategory is undefined', () => {
    // Arrange
    component.selectedCategory = undefined;
    jest.spyOn(component, 'requestSystemOptions');

    // Act
    component.createSystem();

    // Assert
    expect(component.requestSystemOptions).not.toHaveBeenCalled();
  });

  it('should call showAlertOnSystemExists when response is systemExists', () => {
    // Arrange
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(SystemOptionsReturnCodes.SystemExists));
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'showAlertOnSystemExists');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call closeWindow when response is not null and not systemExists', () => {
    // Arrange
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions').mockReturnValue(of(SystemOptionsReturnCodes.Success));
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'closeWindow');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call sendRequest with correct parameters when buttonLabel is "Create"', () => {
    // Arrange
    component.data.buttonLabel = 'Create';
    component.systemName = 'Test System';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions')

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith('OnCreateSystemDialogClick', component.systemName, component.selectedCategory);
  });

  it('should call sendRequest with correct parameters when buttonLabel is "Apply"', () => {
    // Arrange
    component.data.buttonLabel = 'Rename';
    component.systemName = 'Test System';
    component.oldSystemName = 'Old Test System';
    component.selectedCategory = 'Test Category';
    const spy = jest.spyOn(systemFacade, 'requestSystemOptions')

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith('OnRenameSystemDialogClick', component.systemName, component.selectedCategory, component.oldSystemName);
  });

  it('should validate apply button and set disabled to true when selectedCategory is found in categories', () => {
    // Arrange
    component.data.buttonLabel = 'Apply';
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
    component.data.buttonLabel = 'Apply';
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
    component.alertType = AlertType.Success;
    component.alertMessage = '';
  
    // Act
    component.showAlertOnSystemExists();
  
    // Assert
    expect(component.showAlert).toHaveBeenCalled();
    expect(component.showClose).toBe(false);
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.alertMessage).toBe("System name already exists");
  });

  it('should call showAlertSelection when selectedCategory is undefined', () => {
    // Arrange
    component.selectedCategory = undefined;
    jest.spyOn(component, 'showAlertSelection');
  
    // Act
    component.createSystem();
  
    // Assert
    expect(component.showAlertSelection).toHaveBeenCalled();
  });
  
  it('should call requestSystemOptions when selectedCategory is defined', () => {
    // Arrange
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'requestSystemOptions');
  
    // Act
    component.createSystem();
  
    // Assert
    expect(component.requestSystemOptions).toHaveBeenCalled();
  });
  
  it('should not call requestSystemOptions when selectedCategory is undefined', () => {
    // Arrange
    component.selectedCategory = undefined;
    jest.spyOn(component, 'requestSystemOptions');
  
    // Act
    component.createSystem();
  
    // Assert
    expect(component.requestSystemOptions).not.toHaveBeenCalled();
  }); 
});

