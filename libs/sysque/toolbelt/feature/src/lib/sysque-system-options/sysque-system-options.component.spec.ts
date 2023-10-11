import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SysqueSystemOptionsComponent } from './sysque-system-options.component';
import { SystemOptions } from '../models/system-options';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';

describe('SysqueSystemOptionsComponent', () => {
  let component: SysqueSystemOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemOptionsComponent>;
  const buttonLabel = "button label"
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemOptionsComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule]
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
  
  it('should call closeWindow method when createSystem is called', () => {
    // Arrange
    jest.spyOn(component, 'closeWindow');
    
    // Act
    component.createSystem();
    
    // Assert
    expect(component.closeWindow).toHaveBeenCalled();
  });
});