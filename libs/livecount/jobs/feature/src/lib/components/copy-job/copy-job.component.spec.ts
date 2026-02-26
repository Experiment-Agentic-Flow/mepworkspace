import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DevExtremeModule } from 'devextreme-angular';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CopyJobComponent } from './copy-job.component';

describe('CopyJobComponent', () => {
  let component: CopyJobComponent;
  let fixture: ComponentFixture<CopyJobComponent>;

  beforeEach(async () => {
    const livecountJobsFacade = MockService(LivecountJobsFacade);
    livecountJobsFacade.copyJobResult$ = of();
    livecountJobsFacade.copyJobError$ = of();

    await TestBed.configureTestingModule({
      declarations: [CopyJobComponent, MockDirective(SpinnerDirective)],
      imports: [FormsModule, ReactiveFormsModule, MockModule(DevExtremeModule)],
      providers: [{ provide: LivecountJobsFacade, useFactory: () => livecountJobsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should subscribe to copyJobResult$ which closes the popup and emits close event to the calling component', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.copyJobResult$ = of({ job: { newJobId: '1234' } });
      component.copyJobInProgress = true;
      component.isVisible = true;
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});

      component.ngOnInit();

      expect(component.copyJobInProgress).toBe(false);
      expect(component.isVisible).toBe(false);
      expect(component.close.emit).toHaveBeenCalledWith({ job: { newJobId: '1234' } } as any);
    });

    it('should subscribe to copyJobError$ which closes the popup and emits close event to the calling component', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.copyJobError$ = of('test error');
      component.copyJobInProgress = true;
      component.isVisible = true;
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});

      component.ngOnInit();

      expect(component.copyJobInProgress).toBe(false);
      expect(component.isVisible).toBe(false);
      expect(component.close.emit).toHaveBeenCalledWith(null);
    });
  });

  describe('onSubmit', () => {
    [
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: undefined, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: undefined, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: undefined },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: undefined },
    ].forEach((copyJobSettings) => {
      it('should call the copy job on the facade if the job form is valid and set the copy to in progress', () => {
        const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
        component.copyJobInProgress = false;
        component.selectedEstimate = { id: '1234' } as Estimate;
        jest.spyOn(component, 'copyJobName', 'get').mockReturnValue({ markAsTouched() {} } as any);
        component.copyJobForm = <any>{
          get() {
            return;
          },
          valid: true,
          value: {
            copyJobCopyAnnotations: copyJobSettings.copyJobCopyAnnotations,
            copyJobCopyDrawings: copyJobSettings.copyJobCopyDrawings,
            copyJobName: 'New copy',
            oldJobId: '',
          },
        };
        jest.spyOn(component.close, 'emit').mockImplementation(() => {});
        jest.spyOn(component.copyJobName, 'markAsTouched').mockImplementation(() => {});
        jest.spyOn(livecountJobsFacade, 'copyJob').mockImplementation(() => {});

        component.onSubmit();

        expect(component.copyJobInProgress).toBe(true);
        expect(livecountJobsFacade.copyJob).toHaveBeenCalledWith({
          copyAnnotations: copyJobSettings.copyJobCopyAnnotations || false,
          copyDrawings: copyJobSettings.copyJobCopyDrawings || false,
          newJobName: 'New copy',
          oldJobId: '1234',
        });
        expect(component.copyJobName.markAsTouched).toHaveBeenCalled();
      });
    });

    [
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: undefined, copyJobCopyDrawings: true },
      { copyJobCopyAnnotations: undefined, copyJobCopyDrawings: false },
      { copyJobCopyAnnotations: true, copyJobCopyDrawings: undefined },
      { copyJobCopyAnnotations: false, copyJobCopyDrawings: undefined },
    ].forEach((copyJobSettings) => {
      it('should not call the copy job on the facade if the job form is not valid and not set the copy to in progress', () => {
        const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
        component.copyJobInProgress = false;
        component.selectedEstimate = { id: '1234' } as Estimate;
        jest.spyOn(component, 'copyJobName', 'get').mockReturnValue({ markAsTouched() {} } as any);
        component.copyJobForm = <any>{
          get() {
            return { markAsTouched() {} };
          },
          valid: false,
          value: {
            copyAnnotations: copyJobSettings.copyJobCopyAnnotations || false,
            copyDrawings: copyJobSettings.copyJobCopyDrawings || false,
            copyJobName: 'New copy',
            oldJobId: '12345',
          },
        };

        jest.spyOn(component.copyJobName, 'markAsTouched').mockImplementation(() => {});
        jest.spyOn(livecountJobsFacade, 'copyJob').mockImplementation(() => {});

        component.onSubmit();

        expect(component.copyJobInProgress).toBe(false);
        expect(livecountJobsFacade.copyJob).not.toHaveBeenCalled();
        expect(component.copyJobName.markAsTouched).toHaveBeenCalled();
      });
    });
  });

  it('onShowing() should reset the form each time the popup is open', () => {
    jest.spyOn(component.copyJobForm, 'reset').mockImplementation(() => {});
    component.onShowing();

    expect(component.copyJobForm.reset).toHaveBeenCalled();
  });

  describe('onCancel', () => {
    it('should emit close with false and hide teh popup', () => {
      component.isVisible = true;
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});

      component.onCancel();

      expect(component.close.emit).toHaveBeenCalledWith(false);
      expect(component.isVisible).toBe(false);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('get copyJobName', () => {
    it('should return the jobName object', () => {
      component.copyJobForm = <any>{
        get() {
          return { text: 'test name', markAsTouched() {} };
        },
      };

      const copyJobName = component.copyJobName;

      expect(copyJobName).toEqual(expect.objectContaining(<any>{ text: 'test name' }));
    });

    it('should return null if the jobName object is not set ', () => {
      component.copyJobForm = <any>{
        get() {
          return null;
        },
      };

      const copyJobName = component.copyJobName;

      expect(copyJobName).toBeNull();
    });
  });
});
