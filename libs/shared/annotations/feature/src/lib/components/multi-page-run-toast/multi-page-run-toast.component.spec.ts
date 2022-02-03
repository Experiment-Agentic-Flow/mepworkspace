import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockComponent } from 'ng-mocks';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MultiPageRunToastComponent } from './multi-page-run-toast.component';

describe('MultiPageRunToastComponent', () => {
  let component: MultiPageRunToastComponent;
  let fixture: ComponentFixture<MultiPageRunToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      declarations: [
        MultiPageRunToastComponent,
        MockComponent(ToastNotificationComponent)]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiPageRunToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onPanelClosed', () => {
    it('should emit multiPageRunCancelled', () => {
      const multiPageRunCancelledSpy = spyOn(component.multiPageRunCancelled, 'emit');
      component.onToastClosed();
      fixture.detectChanges();
      expect(multiPageRunCancelledSpy).toHaveBeenCalled();
    });
  });
  describe('selectedScale', () => {
    it('should set selectedScaleId for the input selectedScale', () => {
      component.selectedScaleId = null;
      component.selectedScale = <any>{ id: 'test-scale' };

      fixture.detectChanges();

      expect(component.selectedScaleId).toEqual('test-scale');
    });

    it('should set selectedScaleId for the input selectedScale is undefined', () => {
      component.selectedScaleId = null;
      component.selectedScale = undefined

      fixture.detectChanges();

      expect(component.selectedScaleId).toEqual('');
    });

    it('should set selectedScale and previous scale when the input selectedScale is changed', () => {
      component.selectedScaleId = 'test-scale-1';
      component.selectedScale = <any>{ id: 'test-scale-2' };

      fixture.detectChanges();

      expect(component.selectedScaleId).toEqual('test-scale-2');
    })
  });
});
