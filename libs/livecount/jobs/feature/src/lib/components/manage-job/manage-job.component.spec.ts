import { forwardRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { SelectProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxiToolbarItemComponent } from 'devextreme-angular/ui/nested';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageJobComponent } from './manage-job.component';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { projectId } from '@hcworkspace/electricaldomain/distributionboard/data-access';

describe('ManageJobComponent', () => {
  let component: ManageJobComponent;
  let fixture: ComponentFixture<ManageJobComponent>;
  let stateService: StateService;
  let livecountJobsFacade: LivecountJobsFacade;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      isSpinnerVisible$: EMPTY,
      allEstimates$: EMPTY,
      featureFlagData$: EMPTY,
      hasProjectsFeatureOnLC$: of(true),
      selectedProjectId$: EMPTY,
      companySettings$: of({
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.HVAC] as DiscriminatorIndustry[],
      } as CompanySettings),
      allUserProjects$: of([
        { id: 'test', name: 'test' },
        { id: 'test1', name: 'test1' },
      ] as ProjectResponse[]),
      createEstimate: () => {},
    });
    spyOnAllFunctions(stateService);

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      manageJobWithNewProject: () => {},
    });
    spyOnAllFunctions(livecountJobsFacade);

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [
        ManageJobComponent,
        MockDirective(SpinnerDirective),
        MockComponent(NgSelectComponent),
        MockComponent(SelectProjectComponent),
        MockComponent(DxiToolbarItemComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: LivecountJobsFacade, useFactory: () => livecountJobsFacade },
        {
          provide: NG_VALUE_ACCESSOR,
          useExisting: forwardRef(() => component),
          multi: true,
        },
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    spyOn(_localStorage, 'getItem');
    spyOn(_localStorage, 'setItem');
  });

  function createComponent() {
    fixture = TestBed.createComponent(ManageJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.createNewProjectOption = <any>{
      name: 'createNewProject',
      isCreateNewProjectOption: true,
    };
    component.projectId = 'test';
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

  describe('ngOnInit', () => {
    it('should initialise industries data', () => {
      const component = createComponent();
      stateService.companySettings$ = of({
        industry: DiscriminatorIndustry.Mechanical,
      } as CompanySettings);
      component.availableIndustries = [{ name: 'test', type: DiscriminatorIndustry.Mechanical }];

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ name: 'test', type: DiscriminatorIndustry.Mechanical })
      );

      component.ngOnInit();
      expect(component.currentIndustry).toEqual({ name: 'test', type: DiscriminatorIndustry.Mechanical });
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

  describe('onShowing', () => {
    it('should set default values and selected project as create new project on no project id', () => {
      const component = createComponent();
      component.projectId = NO_PROJECT;
      component.isNoProjectSelected = true;
      component.availableIndustries = [{ name: 'test', type: DiscriminatorIndustry.Mechanical }];

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ name: 'test', type: DiscriminatorIndustry.Mechanical })
      );

      component.onShowing();

      expect(component.selectedProjectId).toEqual(NO_PROJECT);
      expect(component.selectedProject).toEqual(component.createNewProjectOption);
      expect(component.jobForm.controls.measurementSystem.value).toEqual(component.MeasurementSystemKeys[0]);
    });

    it('should set the selected project from the projects list when project id is different from NO_PROJECT', () => {
      stateService.allUserProjects$ = of([
        { id: 'project-id', name: 'project-name' },
        { id: 'another-project-id', name: 'another-project-name' },
      ] as ProjectResponse[]);
      const component = createComponent();
      component.projectId = 'project-id';

      component.onShowing();

      expect(component.selectedProjectId).toEqual('project-id');
      expect(component.selectedProject).toEqual({ id: 'project-id', name: 'project-name' } as ProjectResponse);
      expect(component.jobForm.controls.measurementSystem.value).toEqual(component.MeasurementSystemKeys[0]);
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
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.isNoProjectSelected = true;

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalled();
      expect(component.isNoProjectSelected).toBeFalsy();
    });

    it('should emit close event', () => {
      const component = createComponent();
      spyOn(component.close, 'emit');
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should reset job form', () => {
      const component = createComponent();
      spyOn(component.close, 'emit');
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should not submit twice', () => {
      const component = createComponent();
      component.isSubmitted = true;

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    it('should manage job creation after creating a new project', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(component.MeasurementSystemKeys[0]);
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.selectedProject = component.createNewProjectOption;

      component.onSubmit();

      const estimate = {
        name: 'test',
        measurementSystem: 'UsScale',
        projectId: undefined,
        industry: DiscriminatorIndustry.Mechanical,
        version: 2,
      };

      expect(livecountJobsFacade.manageJobWithNewProject).toHaveBeenCalledOnceWith(estimate as Estimate);
    });
  });

  describe('onSelectionChanged', () => {
    it('should set selected projects and Id', () => {
      const component = createComponent();

      component.onSelectionChanged({ id: 'test' });

      expect(component.selectedProject).toEqual({ id: 'test' } as ProjectResponse);
      expect(component.selectedProjectId).toEqual('test');
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it('should set selected projects and Id', () => {
      const component = createComponent();

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProject).toEqual({
        name: 'createNewProject',
        isCreateNewProjectOption: true,
      } as any);
      expect(component.selectedProjectId).toBeUndefined();
    });
  });

  describe('whitespaceValidator', () => {
    it('should return whitespace error if value is whitespace', () => {
      const component = createComponent();
      const control = { value: ' ' };

      const result = component.whitespaceValidator(control as AbstractControl);

      expect(result).toEqual({ whitespace: true });
    });

    it('should return null if value is not whitespace', () => {
      const component = createComponent();
      const control = { value: 'test' };

      const result = component.whitespaceValidator(control as AbstractControl);

      expect(result).toEqual(null);
    });
  });

  describe('isNoProjectSelected', () => {
    [null, undefined, '', NO_PROJECT].forEach((projectId) => {
      it('should return true if selected project is create new project option', () => {
        stateService.hasProjectsFeatureOnLC$ = of(true);
        const component = createComponent();
        component.projectId = projectId;

        component.ngOnInit();

        expect(component.isNoProjectSelected).toBe(true);
      });
    });

    it('should return false if selected project is not create new project option', () => {
      stateService.hasProjectsFeatureOnLC$ = of(true);
      const component = createComponent();
      component.projectId = 'test';

      component.ngOnInit();

      expect(component.isNoProjectSelected).toBe(false);
    });

    [null, undefined, '', NO_PROJECT, 'test'].forEach((projectId) => {
      it('should return false if projects feature is disabled', () => {
        stateService.hasProjectsFeatureOnLC$ = of(false);
        const component = createComponent();
        component.projectId = projectId;

        component.ngOnInit();

        expect(component.isNoProjectSelected).toBe(false);
      });
    });
  });
});
