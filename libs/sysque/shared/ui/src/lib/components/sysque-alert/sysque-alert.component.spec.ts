import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueAlertComponent } from './sysque-alert.component';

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
  it('should display the message passed in through the message input', () => {
    const message = 'Test message';
    component.message = message;
    fixture.detectChanges();
    const messageElement = fixture.nativeElement.querySelector('.message');
    expect(messageElement.textContent).toContain(message);
  });

  it('should display the correct alert type based on the type input', () => {
    component.alertType = 'success';
    fixture.detectChanges();
    const alertElement = fixture.nativeElement.querySelector('.alert');
    expect(alertElement.classList.contains('alert-success')).toBe(true);
  });

  it('should display the default alert type if no type input is provided', () => {
    fixture.detectChanges();
    const alertElement = fixture.nativeElement.querySelector('.alert');
    expect(alertElement.classList.contains('alert-info')).toBe(true);
  });
});
