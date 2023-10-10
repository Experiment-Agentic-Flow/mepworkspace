import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SysqueSystemOptionsComponent } from './sysque-system-options.component';
import { SystemOptions } from '../models/system-options';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';

describe('SysqueSystemOptionsComponent', () => {
  let component: SysqueSystemOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemOptionsComponent>;
  const buttonLabel =  "button label"
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemOptionsComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule],
      providers: [DotNetRequestMessageService],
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

  it('should disable create button if user input does not start with a letter', () => {
    component.systemName = '123';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(true);
  });

  it('should enable create button if user input starts with a letter', () => {
    component.systemName = 'abc123';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(false);
  });

  it('should show alert when showAlert is called', () => {
    component.showAlert();
    expect(component.warningMessage).toBe('Alert Please enter a valid system name.');
    expect(component.height).toBe(component.alertHeight);
  });

  it('should hide alert when hideAlert is called', () => {
    component.hideAlert();
    expect(component.warningMessage).toBe('');
    expect(component.height).toBe(component.nonAlertHeight);
  });

  it('should send request when createSystem button is clicked', () => {    
     jest.spyOn(component.messageHandler, 'sendRequest');
     component.systemName = 'abc';
     component.createSystem();
     expect(component.messageHandler.sendRequest).toHaveBeenCalledWith('OnSysqueSystemOptionsCommand', ['abc']);
   });

   it('should call validateCreateButton when onUserInputChanged is called', () => {
    const spy = jest.spyOn(component, 'validateCreateButton');
    component.onUserInputChanged();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should disable create button if user input is empty', () => {
    component.systemName = '';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(true);
  });
  
  it('should disable create button if user input starts with a space', () => {
    component.systemName = ' abc';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(true);
  });  
  
  it('should enable create button if user input contains only letters', () => {
    component.systemName = 'abc';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(false);
  });
  
  it('should enable create button if user input contains only letters and spaces', () => {
    component.systemName = 'abc def';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(false);
  });
  
  it('should enable create button if user input contains only letters, spaces and numbers', () => {
    component.systemName = 'abc 123 def';
    component.validateCreateButton();
    expect(component.isCreateButtonDisabled).toBe(false);
  });
});