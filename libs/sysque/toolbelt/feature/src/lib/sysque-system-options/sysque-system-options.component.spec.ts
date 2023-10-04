/* tslint:disable:no-unused-variable */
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
  const componentTitle = "test Component Title"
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
    data.componentTitle = componentTitle
    component.data = data;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueSystemOptionsComponent);
    component = fixture.componentInstance;
    const data = new SystemOptions();
    data.buttonLabel = buttonLabel;
    data.componentTitle = componentTitle
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have a title', () => {
    component.data.componentTitle = componentTitle;
    expect(component.data.componentTitle).toBeDefined();
  });

  it('should disable create button if user input does not start with a letter', () => {
    component.userInput = '123';
    component.validateCreateButton();
    expect(component.isCreatretButtonDisabled).toBe(true);
  });

  it('should enable create button if user input starts with a letter', () => {
    component.userInput = 'abc123';
    component.validateCreateButton();
    expect(component.isCreatretButtonDisabled).toBe(false);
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

  // it('should send request when createSystem button is clicked', () => {    
  //   jest.spyOn(component.messageHandler, 'sendRequest');
  //   component.userInput = 'abc';
  //   component.createSystem();
  //   expect(component.messageHandler.sendRequest).toHaveBeenCalledWith('OnSysqueSystemOptionsCommand', ['abc']);
  // });

});
