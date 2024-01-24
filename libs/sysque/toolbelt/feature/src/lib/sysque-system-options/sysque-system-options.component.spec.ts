import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SysqueSystemOptionsComponent, SystemOptionsReturnCodes } from './sysque-system-options.component';
import { SystemOptions } from '../models/system-options';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ISystemOptionsFacade, SYSTEM_OPTIONS_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';
import { LocalStorageService } from "../../../../utils/src/lib/local-storage/local-storage.service";
import { AlertType } from '../../../../../../../libs/sysque/shared/ui/src/lib/enums/alert-types';
import { GlobalConstants } from '../constants/global-constants';

describe('SysqueSystemOptionsComponent', () => {
  let component: SysqueSystemOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemOptionsComponent>;
  const buttonLabel = "button label"
  let systemFacade: ISystemOptionsFacade
  let toolFacade: IToolbeltFacade
  const localStorage = <LocalStorageService>{};
  systemFacade = {} as ISystemOptionsFacade;
  toolFacade = {} as IToolbeltFacade;
  systemFacade.requestSystemOptions = jest.fn().mockReturnValue(of('test'));
  systemFacade.getLocalStorageItem = jest.fn().mockReturnValue('test');
  systemFacade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('test'));
  systemFacade.updateSystemInfo = jest.fn();
  systemFacade.closeWindow = jest.fn().mockReturnValue(of(true));
  systemFacade.windowResize = jest.fn();
  toolFacade.showWindow = jest.fn();

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemOptionsComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule],
      providers: [
        { provide: SYSTEM_OPTIONS_FACADE_TOKEN, useValue: systemFacade },
        { provide: TOOLBELT_FACADE_TOKEN, useValue: toolFacade }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSystemOptionsComponent);
    component = fixture.componentInstance;
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    component.data = data;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueSystemOptionsComponent);
    component = fixture.componentInstance;
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should close the window and emit close event when closeWindow is called and systemOptionsFacade returns true', () => {
    // Arrange
    const response = of(true);
    jest.spyOn(systemFacade, 'closeWindow').mockReturnValue(response);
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
    component.nonAlertHeight = 100;
    component.height = 200;

    // Act
    component.onDismissClick(event);

    // Assert
    expect(component.height).toBe(component.nonAlertHeight);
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

  it('should validate apply button when buttonLabel is "Apply"', () => {
    // Arrange
    component.data.buttonLabel = 'Apply';
    component.systemState = { selectedSystem: 'Test System', selectedCategory: 'Test Category' };
    jest.spyOn(systemFacade, 'getLocalStorageItem').mockReturnValue(JSON.stringify(component.systemState));
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(-1);
    
    // Act
    component.validateApply();
    
    // Assert
    //expect(systemFacade).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, component.systemState);
    expect(component.systemName).toBe('Test System');
    expect(component.oldSystemName).toBe('Test System');
    expect(component.selectedCategory).toBe('Test Category');
    expect(component.displayExpr).toBe('Test Category');
    expect(component.categoryIndex).toBe(-1);
    expect(component.disabled).toBe(false);
  });
  
  it('should validate apply button and set disabled to true when selectedCategory is found in categories', () => {
    // Arrange
    component.data.buttonLabel = 'Apply';
    const systemState = JSON.stringify({ selectedSystem: 'Test System', selectedCategory: 'Test Category' });
    jest.spyOn(systemFacade, 'getLocalStorageItem').mockReturnValue(systemState);
    jest.spyOn(component.categories, 'findIndex').mockReturnValue(0);
  
    // Act
    component.validateApply();
  
    // Assert
    expect(component.systemName).toBe('Test System');
    expect(component.oldSystemName).toBe('Test System');
    expect(component.selectedCategory).toBe('Conduit');
    expect(component.displayExpr).toBe('Conduit');
    expect(component.categoryIndex).toBe(0);
    expect(component.disabled).toBe(true);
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
    expect(component.alertMessage).toBe("<strong>Failure</strong>  System name already exist.");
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