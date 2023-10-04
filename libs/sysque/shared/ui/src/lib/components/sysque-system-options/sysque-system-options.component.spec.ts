/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SysqueSystemOptionsComponent } from './sysque-system-options.component';

describe('SysqueSystemOptionsComponent', () => {
  let component: SysqueSystemOptionsComponent;
  let fixture: ComponentFixture<SysqueSystemOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSystemOptionsComponent],
      imports: [FormsModule],
      providers: [DotNetRequestMessageService],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSystemOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueSystemOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have a title', () => {
    component.title = 'Test Title';
    expect(component.title).toBeDefined();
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

  it('should send request when createSystem button is clicked', () => {    
    jest.spyOn(component.messageHandler, 'sendRequest');
    component.userInput = 'abc';
    component.createSystem();
    expect(component.messageHandler.sendRequest).toHaveBeenCalledWith('OnSysqueSystemOptionsCommand', ['abc']);
  });

});
