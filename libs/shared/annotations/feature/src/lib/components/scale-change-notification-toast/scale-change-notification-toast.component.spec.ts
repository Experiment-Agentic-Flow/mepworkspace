import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScaleChangeNotificationToastComponent } from './scale-change-notification-toast.component';

describe('ScaleChangeNotificationToastComponent', () => {
  let component: ScaleChangeNotificationToastComponent;
  let fixture: ComponentFixture<ScaleChangeNotificationToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ScaleChangeNotificationToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScaleChangeNotificationToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onScaleChangeCancelled', () => {
    it('should emit scaleChangeNotificationCancelled', () => {
      const cancelSpy = spyOn(component.scaleChangeNotificationCancelled, 'emit');
      component.onScaleChangeCancelled();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onScaleChangeOk', () => {
    it('should emit scaleChangeNotificationCancelled', () => {
      const okSpy = spyOn(component.scaleChangeNotificationOk, 'emit');
      component.onScaleChangeOk();
      expect(okSpy).toHaveBeenCalled();
    });
  });
});
