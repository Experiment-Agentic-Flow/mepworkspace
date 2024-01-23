import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SysqueSystemOptionsComponent, SystemOptionsReturnCodes } from './sysque-system-options.component';
import { SystemOptions } from '../models/system-options';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { SYSTEM_OPTIONS_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface';
import { TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';


describe('SysqueSystemOptionsComponent', () => {
  let component: SysqueSystemOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemOptionsComponent>;
  const buttonLabel = "button label"
  const mockSystemOptionsFacade = {
    requestSystemOptions: jest.fn().mockReturnValue(SystemOptionsReturnCodes.SystemExists),
  };
  const mockToolbeltFacade = {
    showWindow: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemOptionsComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule],
      providers: [
        { provide: SYSTEM_OPTIONS_FACADE_TOKEN, useValue: mockSystemOptionsFacade },
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade }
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
    const spy = jest.spyOn(mockSystemOptionsFacade, 'requestSystemOptions').mockReturnValue(SystemOptionsReturnCodes.SystemExists);
    component.selectedCategory = 'Test Category';
    jest.spyOn(component, 'showAlertOnSystemExists');

    // Act
    component.createSystem();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.showAlertOnSystemExists).toHaveBeenCalled();
  });

  it('should call closeWindow when response is not null and not systemExists', () => {
    // Arrange
    const spy = jest.spyOn(mockSystemOptionsFacade, 'requestSystemOptions').mockReturnValue(SystemOptionsReturnCodes.Success);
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
    const spy = jest.spyOn(mockSystemOptionsFacade, 'requestSystemOptions')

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
    const spy = jest.spyOn(mockSystemOptionsFacade, 'requestSystemOptions')

    // Act
    component.requestSystemOptions();

    // Assert
    expect(spy).toHaveBeenCalledWith('OnRenameSystemDialogClick', component.systemName, component.selectedCategory, component.oldSystemName);
  });
});