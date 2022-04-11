import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { LinkedViewToastComponent } from './linked-view-toast.component';

describe('LinkedViewToastComponent', () => {
  let component: LinkedViewToastComponent;
  let fixture: ComponentFixture<LinkedViewToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [ LinkedViewToastComponent, MockComponent(ToastNotificationComponent) ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkedViewToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToastCancelled', () => {
    it('should emit a cancel event', () => {
      const cancelSpy = spyOn(component.toastCancelled, 'emit');
      component.onToastCancelled();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onNextButtonClicked', () => {
    it('should emit a next button click event', () => {
      const nextBtnSpy = spyOn(component.nextButtonClicked, 'emit');
      component.onNextButtonClicked();
      expect(nextBtnSpy).toHaveBeenCalled();
    });
  });
});
