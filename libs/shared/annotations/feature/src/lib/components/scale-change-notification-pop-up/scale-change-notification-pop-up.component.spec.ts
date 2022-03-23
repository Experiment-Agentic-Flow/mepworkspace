import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScaleChangeNotificationPopUpComponent } from './scale-change-notification-pop-up.component';


describe('ScaleChangeNotificationPopUpComponent', () => {
  let component: ScaleChangeNotificationPopUpComponent;
  let fixture: ComponentFixture<ScaleChangeNotificationPopUpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ScaleChangeNotificationPopUpComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScaleChangeNotificationPopUpComponent);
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
