import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ScaleChangeNotificationPopUpComponent } from './scale-change-notification-pop-up.component';

describe('ScaleChangeNotificationPopUpComponent', () => {
  let component: ScaleChangeNotificationPopUpComponent;
  let fixture: ComponentFixture<ScaleChangeNotificationPopUpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [ScaleChangeNotificationPopUpComponent, DxPopupTestDoubleComponent, DxTemplateTestDoubleDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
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
      const cancelSpy = jest.spyOn(component.scaleChangeNotificationCancelled, 'emit');
      component.onScaleChangeCancelled();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onScaleChangeOk', () => {
    it('should emit scaleChangeNotificationOk', () => {
      const okSpy = jest.spyOn(component.scaleChangeNotificationOk, 'emit');
      component.onScaleChangeOk();
      expect(okSpy).toHaveBeenCalled();
    });
  });
});
