import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { ManualAlignToastComponent } from './manual-align-toast.component';

describe('ManualAlignToastComponent', () => {
  let component: ManualAlignToastComponent;
  let fixture: ComponentFixture<ManualAlignToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [ ManualAlignToastComponent, MockComponent(ToastNotificationComponent) ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManualAlignToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClickCancel', () => {
    it('should emit a cancel event', () => {
      const cancelSpy = spyOn(component.manualAlignToastCancelled, 'emit');
      component.onClickCancel();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onActivateStep2', () => {
    it('should emit an activateStep2 event', () => {
      const activateSpy = spyOn(component.activateStep2, 'emit');
      component.onActivateStep2();
      expect(activateSpy).toHaveBeenCalled();
    });
  });

  describe('onManualAlignmentComplete', () => {
    it('should emit a manualAlignmentComplete event', () => {
      const runSpy = spyOn(component.manualAlignmentComplete, 'emit');
      component.onManualAlignmentComplete();
      expect(runSpy).toHaveBeenCalled();
    });
  });
});
