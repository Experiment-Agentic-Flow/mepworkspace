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
});
