import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueAlertComponent } from './sysque-alert.component';
import { AlertType } from '../../enums/alert-types';
describe('SysqueAlertComponent', () => {
  let component: SysqueAlertComponent;
  let fixture: ComponentFixture<SysqueAlertComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueAlertComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the closeButtonClicked event when the close button is clicked', () => {
    jest.spyOn(component.closeButtonClicked, 'emit');
    component.onCloseButtonClicked();
    expect(component.closeButtonClicked.emit).toHaveBeenCalled();
  });

  it('should hide the alert when the dismiss button is clicked', () => {
    component.message = 'Test message';
    component.onDismissClick();
    expect(component.message).toBe('');
  });
  
  it('should return the correct class for AlertType.Success', () => {
    component.alertType = AlertType.Success;
    expect(component.getClassType()).toBe('sysque-alert-content success msg-single');
  });

  it('should return the correct class for AlertType.Error', () => {
    component.alertType = AlertType.Error;
    expect(component.getClassType()).toBe('sysque-alert-content error msg-single');
  });

  it('should return the correct class for AlertType.Warning', () => {
    component.alertType = AlertType.Warning;
    expect(component.getClassType()).toBe('sysque-alert-content warning msg-single');
  });

  it('should return the correct class for AlertType.Info', () => {
    component.alertType = AlertType.Info;
    expect(component.getClassType()).toBe('sysque-alert-content info msg-single');
  });

  it('should return the correct class for AlertType.SuccessNextLine', () => {
    component.alertType = AlertType.SuccessNextLine;
    expect(component.getClassType()).toBe('sysque-alert-content success msg-multi');
  });

  it('should return the correct class for AlertType.ErrorNextLine', () => {
    component.alertType = AlertType.ErrorNextLine;
    expect(component.getClassType()).toBe('sysque-alert-content error msg-multi');
  });

  it('should return the correct class for AlertType.WarningNextLine', () => {
    component.alertType = AlertType.WarningNextLine;
    expect(component.getClassType()).toBe('sysque-alert-content warning msg-multi');
  });

  it('should return the correct class for AlertType.InfoNextLine', () => {
    component.alertType = AlertType.InfoNextLine;
    expect(component.getClassType()).toBe('sysque-alert-content info msg-multi');
  });

  it('should return correct width for each alert type', () => {
    component.alertType = AlertType.Success;
    expect(component.getWidth()).toEqual('60px');

    component.alertType = AlertType.Error;
    expect(component.getWidth()).toEqual('60px');

    component.alertType = AlertType.Warning;
    expect(component.getWidth()).toEqual('50px');

    component.alertType = AlertType.Info;
    expect(component.getWidth()).toEqual('40px');

    component.alertType = AlertType.SuccessNextLine;
    expect(component.getWidth()).toEqual('60px');

    component.alertType = AlertType.ErrorNextLine;
    expect(component.getWidth()).toEqual('60px');

    component.alertType = AlertType.WarningNextLine;
    expect(component.getWidth()).toEqual('50px');

    component.alertType = AlertType.InfoNextLine;
    expect(component.getWidth()).toEqual('40px');

    component.alertType = AlertType.DuplicateSystemsFound;
    expect(component.getWidth()).toEqual('250px');
  });
});