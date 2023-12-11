import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageJobComponent } from './manage-job.component';

describe('ManageJobComponent', () => {
  let component: ManageJobComponent;
  let fixture: ComponentFixture<ManageJobComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      isSpinnerVisible$: EMPTY,
      allEstimates$: EMPTY,
      featureCreateJobs$: EMPTY,
      featureFlagData$: EMPTY,
      hasProjectsFeatureOnLC$: EMPTY,
      selectedProjectId$: EMPTY,

      createEstimate: () => {},
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [ManageJobComponent, MockDirective(SpinnerDirective)],
      providers: [
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ManageJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should create job form', () => {
      const component = createComponent();

      expect(component.jobForm).toBeTruthy();
    });

    it('should set job name control to empty string', () => {
      const component = createComponent();

      expect(component.jobForm.controls.name.value).toEqual('');
    });

    it('should set measurementSystem control to first measurement system key', () => {
      const component = createComponent();

      expect(component.jobForm.controls.measurementSystem.value).toEqual(component.MeasurementSystemKeys[0]);
    });
  });

  describe('closePopUp', () => {
    it('should emit close event', () => {
      const component = createComponent();
      spyOn(component.close, 'emit');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });
  });

  describe('onShown', () => {
    it('should focus job name input', () => {
      const component = createComponent();
      component.isPopUpVisible = true;
      fixture.detectChanges();

      spyOn(component.jobNameInput.nativeElement, 'focus');

      component.onShown();

      expect(component.jobNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('onSubmit', () => {
    it('should set isSubmitted to true', () => {
      const component = createComponent();
      component.isSubmitted = false;

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    it('should call createEstimate on state service', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalled();
    });

    it('should emit close event', () => {
      const component = createComponent();
      spyOn(component.close, 'emit');

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should reset job form', () => {
      const component = createComponent();
      spyOn(component.jobForm, 'reset');

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);

      component.onSubmit();

      expect(component.jobForm.reset).toHaveBeenCalled();
    });
  });

  describe('whitespaceValidator', () => {
    it('should return whitespace error if value is whitespace', () => {
      const component = createComponent();
      const control = { value: ' ' };

      const result = component.whitespaceValidator(control as any);

      expect(result).toEqual({ whitespace: true });
    });

    it('should return null if value is not whitespace', () => {
      const component = createComponent();
      const control = { value: 'test' };

      const result = component.whitespaceValidator(control as any);

      expect(result).toEqual(null);
    });
  });
});
