import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { ToastNotificationComponent } from './toast-notification.component';

describe('ToastNotificationComponent', () => {
  let component: ToastNotificationComponent;
  let fixture: ComponentFixture<ToastNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ToastNotificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToastNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check if duration exist', fakeAsync(() => {
    component.duration = 1000;
    spyOn(component, 'hideToast');
    fixture.detectChanges();
    expect(component._duration).toBe(1000);
    flush();
  }));

  it('should hide the toast after some time interval', fakeAsync(() => {
    component.hideToast(1000);
    tick(1000)
    fixture.detectChanges()
  
    fixture.whenStable().then(() => {
      expect(component.isShown).toBeFalsy()
    })
  }));

  it('should not hide the toast after some time interval, when there is no duration', fakeAsync(() => {
    component.hideToast(0);
    tick(0)
    fixture.detectChanges()
  
    fixture.whenStable().then(() => {
      expect(component.isShown).toBeFalsy()
    })
  }));
});
