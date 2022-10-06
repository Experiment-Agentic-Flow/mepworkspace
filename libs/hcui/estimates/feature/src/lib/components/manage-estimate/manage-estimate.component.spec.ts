import { getDebugNode } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  ApplicationType,
  ContentLanguage,
  DiscriminatorIndustry
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NO_PROJECT } from '../../models/estimate-constants';
import { ManageEstimateComponent } from './manage-estimate.component';

describe('ManageEstimateComponent', () => {
  const allUserProjects = [
    {
      name: 'Westminster Building',
      startDate: new Date(2021, 6, 4),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 20),
      createdOn: new Date(2021, 6, 20),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 1',
      startDate: new Date(2021, 4, 3),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 21),
      createdOn: new Date(2021, 6, 21),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 2',
      startDate: new Date(2020, 11, 4),
      endDate: new Date(2021, 3, 31),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 22),
      createdOn: new Date(2021, 6, 22),
      modifiedBy: 'Ken Adams',
    },
  ];

  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
    featureFlagData$: of({ TruEst_ImproveIndustrySelection: false }),
    estimateWbsReferenceTrees$: EMPTY,
    featureMCAALabor$: EMPTY,
    mcaaAuthDetails$: of({}),
    defaultMeasurementUnits$: of(),
    applicationId$: of(),
    resetUsedWorkBreakdowns() {},
    get allUserProjects$() {
      return of(allUserProjects);
    },
    setProjectId(id: string) {},
  };

  const estimatesFacadeStub = {
    createEstimate() {},
    editEstimate() {},
    manageEstimateWithNewProject() {},
    isActionResultSuccessfull$: of(true),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ManageEstimateComponent, MockDirective(SpinnerDirective)],
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule, NgSelectModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    spyOn(_localStorage, 'getItem');
    spyOn(_localStorage, 'setItem');
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    [true, false].forEach((value) => {
      it(`should set selectIndustryEnabled to ${value} when TruEst_ImproveIndustrySelection is set to ${value} `, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: value });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.selectIndustryEnabled).toEqual(value);
      });
    });

    [
      { industry: DiscriminatorIndustry.Mechanical, isChLicense: false, isUKLicense: false, result: true },
      { industry: DiscriminatorIndustry.Mechanical, isChLicense: true, isUKLicense: false, result: false },
      { industry: DiscriminatorIndustry.Mechanical, isChLicense: false, isUKLicense: true, result: false },
      { industry: DiscriminatorIndustry.Mechanical, isChLicense: true, isUKLicense: true, result: false },
      { industry: DiscriminatorIndustry.Electrical, isChLicense: false, isUKLicense: false, result: false },
      { industry: DiscriminatorIndustry.Electrical, isChLicense: true, isUKLicense: false, result: false },
      { industry: DiscriminatorIndustry.Electrical, isChLicense: false, isUKLicense: true, result: false },
      { industry: DiscriminatorIndustry.Electrical, isChLicense: true, isUKLicense: true, result: false },
    ].forEach((value) => {
      it(`should set isMechanicalNA to ${value.result} when industry is ${value.industry} and isChLicense is ${value.isChLicense} and isUKLicense is ${value.isUKLicense} `, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: value.industry });
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: value });
        stateServiceStub.isUkLicense$ = of(value.isUKLicense);
        stateServiceStub.isCHLicense$ = of(value.isChLicense);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.isMechanicalNA).toEqual(value.result);
      });
    });

    [
      { arrayValue: null, stringValue: 'null', selectIndustryEnabled: true },
      { arrayValue: [], stringValue: 'empty', selectIndustryEnabled: true },
      { arrayValue: null, stringValue: 'null', selectIndustryEnabled: false },
      { arrayValue: [], stringValue: 'empty', selectIndustryEnabled: false },
    ].forEach((value) => {
      it(`should set availableIndustries to the industry property when selectedIndustries is ${value.stringValue} and selectIndustryEnabled is set to ${value.selectIndustryEnabled}`, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          selectedIndustries: value.arrayValue,
        });
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: value.selectIndustryEnabled });
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.isCHLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.availableIndustries).toEqual([
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
        ]);
      });
    });

    [
      {
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical,
        result: [{ type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' }],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Mechanical,
        result: [{ type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' }],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Electrical,
        result: [
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
        ],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical,
        result: [
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
        ],
      },
    ].forEach((value) => {
      it(`should set availableIndustries to the industries the customer has selected as used in their organisation, if selectIndustryEnabled is true, these will appear in the order of the DiscriminatorIndustry enum`, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          selectedIndustries: value.selectedIndustries,
        });
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: true });
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.isCHLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.availableIndustries).toEqual(value.result);
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true AND not found in local storage`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: true });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
        ];
      });

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'en.mepEstimates.industry.electrical',
      });
    });

    it(`should set currentIndustry to the previously used industry when selectIndustryEnabled is true`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: true });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ type: 'Mechanical', name: 'en.mepEstimates.industry.mechanical' })
      );

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Mechanical,
        name: 'en.mepEstimates.industry.mechanical',
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true BUT previously used industry isn't available`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: true });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ type: 'Another', name: 'en.mepEstimates.industry.another' })
      );

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'en.mepEstimates.industry.electrical',
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is false`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: false });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
        ];
      });

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'en.mepEstimates.industry.electrical',
      });
    });
  });

  it('should set default isOnSubmit = false', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isOnSubmit).toBeFalsy();
  });

  it('should set default isFormSubmitted = false', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeFalsy();
  });

  it('should set default isAlive = true', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isAlive).toBeTruthy();
  });

  it('should set estimateWbsTreeList when creating the component', () => {
    const referenceData = [
      <WbsReferenceData>{
        color: 'red',
        treeId: 'treeId',
        treeName: 'WorkBreakdown',
      },
    ];

    const expectedWbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId',
        name: 'WorkBreakdown',
      },
    ];
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.estimateWbsTreeList).toEqual(expectedWbsTreeList);
  });

  it('should set createNewProjectOption', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect((<any>component.createNewProjectOption).isCreateNewProjectOption).toBeTruthy();
  });

  describe('Labor Units', () => {
    it('should not show Labor Units control for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;
      component.estimateViewModel = new HcuiEstimateViewModel('estimator');
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();
      spyOn(component, 'setAllowedLaborUnits');

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).toBeNull();
    });

    it('should show Labor Units control for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.applicationId$ = of(ApplicationType.Mep);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
      component.isPopUpVisible = true;
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields');
      spyOn(component, 'setAllowedLaborUnits');
      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).not.toBeNull();
    });
  });

  describe('Measurements Units', () => {
    it('should not show Measurements Units for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;
      component.estimateViewModel = new HcuiEstimateViewModel('estimator');
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#imperialUnit');
      expect(element).toBeNull();
    });

    it('should show Measurements Units for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
      component.isPopUpVisible = true;
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();
      spyOn(component, 'setAllowedLaborUnits');

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#UsScale');
      expect(element).not.toBeNull();
    });
  });

  describe('selectedProject', () => {
    it('should set validation on projectSelector when isProjectRequired = true', () => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isProjectSelectionEnabled = true;
      component.isProjectRequired = true;
      fixture.detectChanges();

      const estimateprojectSelectControl = component.estimateForm.get('projectSelector');
      estimateprojectSelectControl.setValue(null);
      component.isOnSubmit = true;

      expect(estimateprojectSelectControl.errors).toBeDefined();
    });

    it('should not set validation on projectSelector when isProjectRequired = false', () => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isProjectSelectionEnabled = true;
      component.isProjectRequired = false;
      fixture.detectChanges();

      const estimateprojectSelectControl = component.estimateForm.get('projectSelector');
      estimateprojectSelectControl.setValue(null);
      component.isOnSubmit = true;

      expect(estimateprojectSelectControl.errors).toBeNull();
    });
  });

  describe('Methods', () => {
    describe('closePopUp', () => {
      it('should call closeEstimatePopUp', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component.close, 'emit');

        component.closePopUp();

        expect(component.close.emit).toHaveBeenCalledWith(false);
      });

      it('should reset the values in the form', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.estimateForm.get('id').value).toBeNull();
        expect(component.estimateForm.get('estimateName').value).toBeNull();
        expect(component.estimateForm.get('estimateId').value).toBeNull();
        expect(component.estimateForm.get('status').value).toBeNull();
        expect(component.estimateForm.get('submitDate').value).toBeNull();
        expect(component.estimateForm.get('laborUnits').value).toBeNull();
        expect(component.estimateForm.get('measurementUnits').value).toBeNull();
      });

      it('should set currentStatus and currentIndustry to null', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.currentStatus).toBeNull();
        expect(component.currentIndustry).toBeNull();
      });

      it('should set currentLaborUnit to null', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.currentLaborUnit).toBeNull();
      });

      it('should set isOnSubmit to false', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.isOnSubmit = true;
        component.closePopUp();

        expect(component.isOnSubmit).toBe(false);
      });
    });

    describe('setDefaultValues', () => {
      it('should set currentMeasuringUnit to metric for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.defaultMeasurementUnits$ = of('MetricScale');
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it('should set currentMeasuringUnit to metric for chLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        stateServiceStub.isUkLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      ['CA', 'US'].forEach((region) => {
        it(`should set currentMeasuringUnit to the user's default value if value is present, for ${region} user`, () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isCHLicense$ = of(false);
          stateServiceStub.isUkLicense$ = of(false);
          stateServiceStub.companySettings$ = of(<any>{ region: region, industry: 'Mechanical' });
          stateServiceStub.defaultMeasurementUnits$ = of('MetricScale');
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          const expectedResult = 'MetricScale';

          component.setDefaultValues();

          expect(component.currentMeasuringUnit).toEqual(expectedResult);
        });
      });

      it(`should set currentMeasuringUnit to imperial for US user with no default value set`, () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        stateServiceStub.defaultMeasurementUnits$ = of(undefined);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedResult = 'UsScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it(`should not preselect a measurement system for CA user with no default value set`, () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'CA', industry: 'Mechanical' });
        stateServiceStub.defaultMeasurementUnits$ = of(undefined);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        const expectedResult = undefined;

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it('should set currentStatus to default values', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        const expectedResult: { type: string; name: any } = { type: 'draft', name: 'Draft' };
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentStatus).toEqual(expectedResult);
      });

      it('should set currentIndustry to the first industry in the availableIndustriesList', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        const expectedResult = { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' };
        fixture.detectChanges();

        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.currentIndustry).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to UK labour for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.companySettings$ = of(<any>{ region: 'UK', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.UKLabour;
        fixture.detectChanges();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });
        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to CH labour for chLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'CH', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.CHLabour;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to MCAA labour for MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.MCAALabor;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.isMechanicalNA = true;
        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to Trimble labour when not MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Electrical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.TrimbleLabor;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set `contentLanguageSelector` control value to null', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.companySettings$ = of(<any>{ region: 'UK', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.estimateForm.get('contentLanguageSelector').value).toBeNull();
      });

      it('should set `measurementUnits` control value to null/undefined for Canadian user', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'CA', industry: 'Mechanical' });
        stateServiceStub.defaultMeasurementUnits$ = of(undefined);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.estimateForm.get('measurementUnits').value).toBeUndefined();
      });

      it('should set projectSelector to createNewProject when projectSelection is enabled', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.isProjectSelectionEnabled = true;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.estimateForm.get('projectSelector').value).toEqual(component.createNewProjectOption);
      });

      it('should set projectSelector to undefined when projectSelection is disabled', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.isProjectSelectionEnabled = false;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'en.mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.estimateForm.get('projectSelector').value).toBeNull();
      });
    });

    describe('onShowing', () => {
      it('should set selectedProjectId based on projectId', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAllowedLaborUnits');
        spyOn(component, 'setDefaultValues');
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.projectId = 'testId';
        component.selectedProjectId = null;

        component.onShowing();

        expect(component.selectedProjectId).toEqual('testId');
      });

      it('should call setDefaultValues for isNewEstimate = true', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAllowedLaborUnits');
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');

        const setDefaulValuesSpy = spyOn(component, 'setDefaultValues');

        component.onShowing();

        expect(setDefaulValuesSpy).toHaveBeenCalledTimes(1);
      });

      using
        .cases([true, false], [false, true])
        .it(
          'should set alowed labour units to [] when on UK or CH license and isNewEstimate = true',
          (ukLicense, chLicense) => {
            const expectedAllowedLabourUnits = [];
            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.isUkLicense$ = of(ukLicense);
            stateServiceStub.isCHLicense$ = of(chLicense);
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            spyOn(component, 'setAllowedLaborUnits');
            spyOn(component, 'setDefaultValues');
            spyOn(component, 'mapViewModelToFormFields').and.returnValue();

            component.isPopUpVisible = true;
            component.isNewEstimate = true;
            component.estimateViewModel = new HcuiEstimateViewModel('estimator');

            component.onShowing();

            expect(component.allowedLaborUnits).toEqual(expectedAllowedLabourUnits);
          }
        );

      it('should call setAllowedLaborUnits for isNewEstimate = true', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.isCHLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        spyOn(component, 'setDefaultValues').and.returnValue();
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits');

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).toHaveBeenCalledTimes(1);
      });

      it('should call mapViewModelToFormFields for isNewEstimate = false', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAllowedLaborUnits');
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        const mapViewModelToFormFieldsSpy = spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        component.onShowing();

        expect(mapViewModelToFormFieldsSpy).toHaveBeenCalledTimes(1);
      });

      using
        .cases([true, false], [false, true])
        .it(
          'set alowed labour units to [] when on UK or CH license and isNewEstimate = false',
          (ukLicense, chLicense) => {
            const expectedAllowedLabourUnits = [];
            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.isUkLicense$ = of(ukLicense);
            stateServiceStub.isCHLicense$ = of(chLicense);
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            spyOn(component, 'setAllowedLaborUnits');
            component.isPopUpVisible = true;
            component.isNewEstimate = false;
            spyOn(component, 'mapViewModelToFormFields').and.returnValue();

            component.onShowing();

            expect(component.allowedLaborUnits).toEqual(expectedAllowedLabourUnits);
          }
        );

      it('should call setAllowedLaborUnits for isNewEstimate = false', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.isCHLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.name = 'testEstimate';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.isPopUpVisible = true;
        component.isNewEstimate = false;
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits');

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).toHaveBeenCalledTimes(1);
      });

      using
        .cases(
          [true, true, NO_PROJECT, true],
          [true, true, '2', true],
          [true, false, NO_PROJECT, false],
          [true, true, '2', true],
          [false, true, NO_PROJECT, false],
          [false, true, '2', false]
        )
        .it(
          'should set isProjectRequired from list base on the othe variables. [isProjectSelectionEnabled, isNewEstimate, selectedProjectId, expectedResult]:',
          (isProjectSelectionEnabled, isNewEstimate, selectedProjId, expectedResult) => {
            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.isCHLicense$ = of(true);
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            fixture.detectChanges();
            spyOn(component, 'setDefaultValues').and.returnValue();
            spyOn(component, 'mapViewModelToFormFields').and.returnValue();
            component.statuses = [];
            component.estimateViewModel = new HcuiEstimateViewModel('estimator');
            component.isNewEstimate = isNewEstimate;
            component.isProjectSelectionEnabled = isProjectSelectionEnabled;
            component.projectId = selectedProjId;

            component.onShowing();

            expect(component.isProjectRequired).toEqual(expectedResult);
          }
        );
    });

    describe('mapViewModelToFormFields', () => {
      it('should set form fileds based on estimateViewModel fields', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.status' as any)
          .and.returnValue({ won: 'Won' } as any)
          .withArgs('mepEstimates.estimates.contentLanguageTypes' as any)
          .and.returnValue({ DECH: 'German (Switzerland)' } as any)
          .withArgs('mepEstimates.selectProject' as any)
          .and.returnValue('Select project' as any)
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue('Create project' as any);

        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.name = 'testEstimate';
        component.estimateViewModel.estimateid = 'testId';
        component.estimateViewModel.status = 'Won';
        const date = new Date();
        component.estimateViewModel.dueDate = date;
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;
        component.isProjectSelectionEnabled = true;
        component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;
        component.projects = [
          {
            id: '1',
            name: 'test',
            description: '',
            startDate: '',
            endDate: '',
            licenseId: '152',
          },
          {
            id: '2',
            name: 'test2',
            description: '',
            startDate: '',
            endDate: '',
            licenseId: '152',
          },
        ];
        component.selectedProjectId = '2';

        component.mapViewModelToFormFields();

        expect(component.estimateForm.controls['estimateName'].value).toEqual('testEstimate');
        expect(component.estimateForm.controls['estimateId'].value).toEqual('testId');
        expect(component.currentStatus).toEqual({ type: 'won', name: 'Won' });
        expect(component.estimateForm.controls['submitDate'].value).toEqual(date);
        expect(component.currentLaborUnit).toEqual(LaborUnits.TrimbleLabor);
        expect(component.estimateForm.controls['measurementUnits'].value).toEqual('MetricScale');

        expect(component.availableIndustries).toEqual([
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: DiscriminatorIndustry.Electrical,
          name: 'en.mepEstimates.industry.electrical',
        });

        const selectedProject = component.estimateForm.get('projectSelector').value;
        expect(selectedProject.id).toEqual('2');
      });

      it('should set form fileds based on estimateViewModel fields - no projectId set', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.status' as any)
          .and.returnValue({ won: 'Won' } as any)
          .withArgs('mepEstimates.estimates.contentLanguageTypes' as any)
          .and.returnValue({ DECH: 'German (Switzerland)' } as any)
          .withArgs('mepEstimates.selectProject' as any)
          .and.returnValue('Select project' as any)
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue('Create project' as any);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.name = 'testEstimate';
        component.estimateViewModel.estimateid = 'testId';
        component.estimateViewModel.status = 'Won';
        const date = new Date();
        component.estimateViewModel.dueDate = date;
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;
        component.isProjectSelectionEnabled = true;
        component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;
        component.projects = [
          {
            id: '1',
            name: 'test',
            description: '',
            startDate: '',
            endDate: '',
            licenseId: '152',
          },
          {
            id: '2',
            name: 'test2',
            description: '',
            startDate: '',
            endDate: '',
            licenseId: '152',
          },
        ];
        component.projectId = null;

        component.mapViewModelToFormFields();

        expect(component.estimateForm.controls['estimateName'].value).toEqual('testEstimate');
        expect(component.estimateForm.controls['estimateId'].value).toEqual('testId');
        expect(component.currentStatus).toEqual({ type: 'won', name: 'Won' });
        expect(component.estimateForm.controls['submitDate'].value).toEqual(date);
        expect(component.currentLaborUnit).toEqual(LaborUnits.TrimbleLabor);
        expect(component.estimateForm.controls['measurementUnits'].value).toEqual('MetricScale');
        const selectedProject = component.estimateForm.get('projectSelector').value;
        expect(selectedProject).toBeNull();
        expect(component.availableIndustries).toEqual([
          { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: DiscriminatorIndustry.Electrical,
          name: 'en.mepEstimates.industry.electrical',
        });
      });

      [
        {
          contentLanguageVal: ContentLanguage.DECH,
          expectedContentLanguage: { name: 'German (Switzerland)', type: 'DECH' },
        },
        {
          contentLanguageVal: ContentLanguage.FRCH,
          expectedContentLanguage: { name: 'Français (Suisse)', type: 'FRCH' },
        },
        { contentLanguageVal: ContentLanguage.EN, expectedContentLanguage: { name: 'EN', type: 'EN' } },
      ].forEach((testData) => {
        it(`isCHLicense=true; should set contentLanguage estimateViewModel field for ${testData.contentLanguageVal}`, () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isCHLicense$ = of(true);
          const translateService = TestBed.inject(TranslocoService);
          const translateObjectSpy = spyOn(translateService, 'translateObject')
            .withArgs('mepEstimates.status' as any)
            .and.returnValue({ won: 'Won' } as any)
            .withArgs('mepEstimates.estimates.contentLanguageTypes' as any)
            .and.returnValue({ DECH: 'German (Switzerland)', FRCH: 'Français (Suisse)' } as any)
            .withArgs('mepEstimates.selectProject' as any)
            .and.returnValue('Select project' as any)
            .withArgs('mepEstimates.createNewProject' as any)
            .and.returnValue('Create project' as any);
          const translateSpy = spyOn(translateService, 'translate').and.returnValue(
            <any>testData.expectedContentLanguage.name
          );
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');
          component.estimateViewModel.name = 'testEstimate';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.status = 'Won';
          const date = new Date();
          component.estimateViewModel.dueDate = date;
          component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
          component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;
          component.estimateViewModel.contentLanguage = testData.contentLanguageVal;
          component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;

          component.mapViewModelToFormFields();

          expect(component.estimateForm.controls['contentLanguageSelector'].value).toEqual(
            testData.expectedContentLanguage
          );
          expect(component.currentContentLanguageName).toEqual(testData.expectedContentLanguage.name);
          expect(component.availableIndustries).toEqual([
            { type: DiscriminatorIndustry.Electrical, name: testData.expectedContentLanguage.name },
          ]);
          expect(component.currentIndustry).toEqual({
            type: DiscriminatorIndustry.Electrical,
            name: testData.expectedContentLanguage.name,
          });
        });

        it('isCHLicense=false; should not set contentLanguage estimateViewModel field', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isCHLicense$ = of(false);
          const translateService = TestBed.inject(TranslocoService);
          const translateSpy = spyOn(translateService, 'translateObject')
            .withArgs('mepEstimates.status' as any)
            .and.returnValue({ won: 'Won' } as any)
            .withArgs('mepEstimates.estimates.contentLanguageTypes' as any)
            .and.returnValue({ DECH: 'German (Switzerland)', FRCH: 'Français (Suisse)' } as any)
            .withArgs('en.mepEstimates.estimates.contentLanguageTypes.FRCH' as any)
            .and.returnValue('Français (Suisse)' as any)
            .withArgs('en.mepEstimates.estimates.contentLanguageTypes.DECH' as any)
            .and.returnValue('German (Switzerland)' as any)
            .withArgs('mepEstimates.selectProject' as any)
            .and.returnValue('Select project' as any)
            .withArgs('mepEstimates.createNewProject' as any)
            .and.returnValue('Create project' as any);
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');
          component.estimateViewModel.name = 'testEstimate';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.status = 'Won';
          const date = new Date();
          component.estimateViewModel.dueDate = date;
          component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
          component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;
          component.estimateViewModel.contentLanguage = testData.contentLanguageVal;
          component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;

          component.mapViewModelToFormFields();

          expect(component.estimateForm.controls['contentLanguageSelector'].value).toBeNull();
          expect(component.currentContentLanguageName).toEqual(undefined);
          expect(component.availableIndustries).toEqual([
            { type: DiscriminatorIndustry.Electrical, name: 'en.mepEstimates.industry.electrical' },
          ]);
          expect(component.currentIndustry).toEqual({
            type: DiscriminatorIndustry.Electrical,
            name: 'en.mepEstimates.industry.electrical',
          });
        });
      });
    });

    describe('onShown', () => {
      it('should set focus on name field', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.name = 'testEstimate';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;

        component.isPopUpVisible = true;
        spyOn(component, 'setDefaultValues').and.returnValue();
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        spyOn(component, 'setAllowedLaborUnits');
        fixture.detectChanges();

        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const content: any = popupInstance.instance.content();

        const element = content.querySelector('#estimateName');
        element.focus = jasmine.createSpy('focus');

        component.onShown();
        expect(element.focus).toHaveBeenCalled();
      });
    });

    describe('Project select dropdown', () => {
      it('should adapt dropdown options panel position when the window is resized', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.name = 'testEstimate';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.isPopUpVisible = true;
        spyOn(component, 'setDefaultValues').and.returnValue();
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        spyOn(component, 'setAllowedLaborUnits');

        fixture.detectChanges();
        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const contentContainer: any = popupInstance.instance.content().parentElement;

        expect(contentContainer.style.overflow).toEqual('visible');
      });
    });

    describe('onSubmit', () => {
      it('should set isOnSubmit to true', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(true);
        fixture.detectChanges();

        component.isOnSubmit = false;
        component.onSubmit();

        expect(component.isOnSubmit).toBe(true);
      });

      it('should exit the method if isFormSubmitted is true', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'mapFormFieldsToViewModel');
        fixture.detectChanges();

        component.isOnSubmit = false;
        component.isFormSubmitted = true;
        component.onSubmit();

        expect(component.isOnSubmit).toBe(false);
        expect(component.mapFormFieldsToViewModel).toHaveBeenCalledTimes(0);
      });

      it('should set isFormSubmitted to true if it is a new estimate', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        fixture.detectChanges();

        component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = true;
        component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });

        component.onSubmit();

        expect(component.isFormSubmitted).toBe(true);
      });

      it('should not close the dialog if the form is invalid', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(true);
        fixture.detectChanges();
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);
        spyOn(component.close, 'emit');

        component.onSubmit();

        expect(component.close.emit).not.toHaveBeenCalledWith(false);
      });

      it('should call editEstimate from EstimatesFacade if the form is valid and is not a new estimate', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.estimateViewModel.name = 'EstimatorName';
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = false;

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');
        const editEstimateSpy = spyOn(estimatesFacade, 'editEstimate');

        component.onSubmit();

        expect(createEstimateSpy).not.toHaveBeenCalled();
        expect(editEstimateSpy).toHaveBeenCalled();
      });

      it('should call mapFormFieldsToViewModel() for isNewEstimate', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');
        spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');

        component.isNewEstimate = true;

        component.onSubmit();

        expect(component.mapFormFieldsToViewModel).toHaveBeenCalled();
      });

      [
        { isNewEstimate: true, createCalled: 1, editCalled: 0 },
        { isNewEstimate: false, createCalled: 0, editCalled: 1 },
      ].forEach((testData) => {
        it(`should call editEstimate/createEstimate from EstimatesFacade`, () => {
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;
          const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
          fixture.detectChanges();

          component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
          component.estimateViewModel = new HcuiEstimateViewModel('estimator');
          component.currentStatus = { type: 'draft', name: 'Draft' };
          component.isNewEstimate = testData.isNewEstimate;
          component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
          spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

          const editEstimateSpy = spyOn(estimatesFacade, 'editEstimate');
          const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');

          component.onSubmit();

          expect(editEstimateSpy).toHaveBeenCalledTimes(testData.editCalled);
          expect(createEstimateSpy).toHaveBeenCalledTimes(testData.createCalled);
        });
      });

      it('should call resetUsedWorkBreakdowns if the form is valid', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        const resetWorkBreakdownsSpy = spyOn(stateServiceStub, 'resetUsedWorkBreakdowns');

        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = true;

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');

        component.onSubmit();

        expect(createEstimateSpy).toHaveBeenCalled();
        expect(resetWorkBreakdownsSpy).toHaveBeenCalledTimes(1);
      });

      it('should call manageEstimateWithNewProject if the form is valid and user creates estimate with Create New Project option', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.isCHLicense$ = of(false);

        const estimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const manageEstimateWithNewProjectSpy = spyOn(estimateFacade, 'manageEstimateWithNewProject').and.callFake(
          () => {}
        );

        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = true;

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

        component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: true });

        component.onSubmit();

        expect(manageEstimateWithNewProjectSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          PendingEstimateMode.Create
        );
      });

      it('should call manageEstimateWithNewProject if the form is valid and user edits estimate with Create New Project option', () => {
        const estimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const manageEstimateWithNewProjectSpy = spyOn(estimateFacade, 'manageEstimateWithNewProject').and.callFake(
          () => {}
        );

        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = false;

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

        component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: true });

        component.onSubmit();

        expect(manageEstimateWithNewProjectSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          PendingEstimateMode.Edit
        );
      });

      it('should store the selected industry in local storage if selectIndustryEnabled is true', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: true });
        component.isNewEstimate = true;
        component.isOnSubmit = false;
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };
        fixture.detectChanges();

        component.onSubmit();

        expect(window.localStorage.setItem).toHaveBeenCalledWith(
          'lastIndustrySelected',
          JSON.stringify(component.currentIndustry)
        );
      });

      it('should not store the selected industry in local storage if selectIndustryEnabled is false', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');
        stateServiceStub.featureFlagData$ = of(<any>{ TruEst_ImproveIndustrySelection: false });
        component.isNewEstimate = true;
        component.isOnSubmit = false;
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };
        fixture.detectChanges();

        component.onSubmit();

        expect(window.localStorage.setItem).not.toHaveBeenCalled();
      });
    });

    describe('mapFormFieldsToViewModel', () => {
      it('should set fields to estimateViewModel when isNewEstimate is true', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.isNewEstimate = true;
        component.selectedProjectId = 'test';
        component.estimateForm.get('estimateName').setValue('test_estimate_name');
        component.estimateForm.get('estimateId').setValue('test_estimate_id');
        const date: Date = new Date();
        component.estimateForm.get('submitDate').setValue(date);
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.MCAALabor;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.name).toEqual('test_estimate_name');
        expect(component.estimateViewModel.estimateid).toEqual('test_estimate_id');
        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.MCAALabor);
        expect(component.estimateViewModel.mcaaLaborChosen).toEqual(true);
        expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
        expect(component.estimateViewModel.currency).toEqual(Currency.USD);
        expect(component.estimateViewModel.status).toEqual('draft');
        expect(component.estimateViewModel.dueDate).toEqual(date);
        expect(component.estimateViewModel.version).toEqual(2);
        expect(component.estimateViewModel.projectId).toEqual('test');
        expect(component.estimateViewModel.industry).toEqual('Mechanical');
        expect(component.estimateViewModel.region).toEqual('US');
      });

      it('should set fields to estimateViewModel when projectId is null and keep initial value of viewModel', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.version = 2;
        component.estimateViewModel.projectId = 'initialValue';
        component.isNewEstimate = false;
        component.projectId = null;
        component.estimateForm.get('estimateName').setValue('test_estimate_name');
        component.estimateForm.get('estimateId').setValue('test_estimate_id');
        const date: Date = new Date();
        component.estimateForm.get('submitDate').setValue(date);
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.MCAALabor;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.name).toEqual('test_estimate_name');
        expect(component.estimateViewModel.estimateid).toEqual('test_estimate_id');
        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.MCAALabor);
        expect(component.estimateViewModel.mcaaLaborChosen).toEqual(true);
        expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
        expect(component.estimateViewModel.currency).toEqual(Currency.USD);
        expect(component.estimateViewModel.status).toEqual('draft');
        expect(component.estimateViewModel.dueDate).toEqual(date);
        expect(component.estimateViewModel.version).toEqual(2);
        expect(component.estimateViewModel.projectId).toEqual('initialValue');
        expect(component.estimateViewModel.industry).not.toEqual('Mechanical');
        expect(component.estimateViewModel.region).not.toEqual('US');
      });

      it('should set fields to estimateViewModel when projectId is NO_PROJECT and keep initial value of viewModel', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = new HcuiEstimateViewModel('testUser');
        component.estimateViewModel.version = 2;
        component.estimateViewModel.projectId = 'initialValue';
        component.isNewEstimate = false;
        component.projectId = NO_PROJECT;
        component.estimateForm.get('estimateName').setValue('test_estimate_name');
        component.estimateForm.get('estimateId').setValue('test_estimate_id');
        const date: Date = new Date();
        component.estimateForm.get('submitDate').setValue(date);
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.MCAALabor;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.name).toEqual('test_estimate_name');
        expect(component.estimateViewModel.estimateid).toEqual('test_estimate_id');
        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.MCAALabor);
        expect(component.estimateViewModel.mcaaLaborChosen).toEqual(true);
        expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
        expect(component.estimateViewModel.currency).toEqual(Currency.USD);
        expect(component.estimateViewModel.status).toEqual('draft');
        expect(component.estimateViewModel.dueDate).toEqual(date);
        expect(component.estimateViewModel.version).toEqual(2);
        expect(component.estimateViewModel.projectId).toEqual('initialValue');
        expect(component.estimateViewModel.industry).not.toEqual('Mechanical');
        expect(component.estimateViewModel.region).not.toEqual('US');
      });

      [
        { laborUnits: LaborUnits.CHLabour, currency: Currency.CHF },
        { laborUnits: LaborUnits.TrimbleLabor, currency: Currency.USD },
        { laborUnits: LaborUnits.UKLabour, currency: Currency.GBP },
      ].forEach((testData) => {
        it(`should set currency based on ${testData.laborUnits}`, () => {
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.estimateForm.get('estimateName').setValue('test_estimate_name');
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');
          component.currentStatus = { type: 'draft', name: 'Draft' };
          component.currentLaborUnit = testData.laborUnits;

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.laborUnits).toEqual(testData.laborUnits);
          expect(component.estimateViewModel.currency).toEqual(testData.currency);
        });

        it('should call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(true);
          stateServiceStub.isCHLicense$ = of(false);
          stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
          component.isNewEstimate = true;
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');

          component.mapFormFieldsToViewModel();

          expect(component.setAppSettingsRequiredDataForNewEstimate).toHaveBeenCalled();
        });

        it('should not call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate = false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(true);
          stateServiceStub.isCHLicense$ = of(false);
          stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
          component.isNewEstimate = false;
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');

          component.mapFormFieldsToViewModel();

          expect(component.setAppSettingsRequiredDataForNewEstimate).not.toHaveBeenCalled();
        });

        it('should set contentLanguage to estimateViewModel on CHLicense for NewEstimate', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(false);
          stateServiceStub.isCHLicense$ = of(true);
          stateServiceStub.companySettings$ = of(<any>{ region: 'CH', industry: 'Mechanical' });
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
          component.isNewEstimate = true;
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.contentLanguage).toEqual(ContentLanguage.DECH);
        });

        it('should set `en` contentLanguage to estimateViewModel on CHLicense for isNewEstimate = false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(false);
          stateServiceStub.isCHLicense$ = of(true);
          stateServiceStub.companySettings$ = of(<any>{ region: 'CH', industry: 'Mechanical' });
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
          component.isNewEstimate = false;
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.contentLanguage).toEqual('en');
        });

        it('should set `en` contentLanguage to estimateViewModel on UkLicense for NewEstimate', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(true);
          stateServiceStub.isCHLicense$ = of(false);
          stateServiceStub.companySettings$ = of(<any>{ region: 'UK', industry: 'Mechanical' });
          const fixture = TestBed.createComponent(ManageEstimateComponent);
          const component = fixture.componentInstance;

          fixture.detectChanges();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          component.estimateForm.get('contentLanguageSelector').setValue({ type: 'DECH' });
          component.isNewEstimate = true;
          component.estimateViewModel = new HcuiEstimateViewModel('testUser');

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.contentLanguage).toEqual('en');
        });
      });
    });

    describe('setAppSettingsRequiredDataForNewEstimate', () => {
      it('should set industry, region and workBreakdownTreeList on the estimateViewModel', () => {
        const referenceData = [
          <WbsReferenceData>{
            color: 'red',
            treeId: 'treeId',
            treeName: 'WorkBreakdown',
          },
        ];

        const expectedWbsTreeList = [
          <WorkBreakdownTree>{
            color: 'red',
            id: 'treeId',
            name: 'WorkBreakdown',
          },
        ];

        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();
        component.estimateViewModel = new HcuiEstimateViewModel('estimator');

        component.setAppSettingsRequiredDataForNewEstimate();

        expect(component.estimateViewModel.industry).toEqual('Mechanical');
        expect(component.estimateViewModel.region).toEqual('US');
        expect(component.estimateViewModel.workBreakdownTreeList).toEqual(expectedWbsTreeList);
      });
    });

    describe('get() showWarningForInvalidContentLanguage', () => {
      it('should show warning on isCHLicense=true when nothing selected and isOnSubmit=true', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.isNewEstimate = true;
        fixture.detectChanges();

        const estimateNameControl = component.estimateForm.get('contentLanguageSelector');
        estimateNameControl.setValue(null);
        component.isOnSubmit = true;

        expect(estimateNameControl.errors).toBeDefined();
        expect(component.showWarningForInvalidContentLanguage).toBe(true);
      });

      it('should not show warning on isCHLicense=true when nothing selected and isOnSubmit=false', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.isNewEstimate = true;
        fixture.detectChanges();

        const estimateNameControl = component.estimateForm.get('contentLanguageSelector');
        estimateNameControl.setValue(null);
        component.isOnSubmit = false;

        expect(estimateNameControl.errors).toBeDefined();
        expect(component.showWarningForInvalidContentLanguage).toBe(false);
      });

      using
        .cases(['DECH'], ['FRCH'])
        .it(
          'should not show warning on isCHLicense=true when something is selected and isOnSubmit=true',
          (contentLanguageName) => {
            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.isCHLicense$ = of(true);
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            component.isNewEstimate = true;
            fixture.detectChanges();

            const estimateNameControl = component.estimateForm.get('contentLanguageSelector');
            estimateNameControl.setValue({ type: contentLanguageName });
            component.isOnSubmit = true;

            expect(estimateNameControl.errors).toBeNull();
            expect(component.showWarningForInvalidContentLanguage).toBe(false);
          }
        );

      it('should not show warning on isCHLicense=false when nothing selected and isOnSubmit=true', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        component.isNewEstimate = true;
        fixture.detectChanges();

        const estimateNameControl = component.estimateForm.get('contentLanguageSelector');
        estimateNameControl.setValue(null);
        component.isOnSubmit = true;

        expect(estimateNameControl.errors).toBeNull();
        expect(component.showWarningForInvalidContentLanguage).toBe(false);
      });
    });

    describe('get() showWarningForInvalidEstimateName', () => {
      using
        .cases([''], [' '], [null], [undefined])
        .it(
          'estimateName should show warning when estimate name is empty, empty with space, null or undefined and create button/enter is pressed',
          (estimateName) => {
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            component.isNewEstimate = true;
            fixture.detectChanges();

            const estimateNameControl = component.estimateForm.get('estimateName');
            estimateNameControl.setValue(estimateName);
            component.isOnSubmit = true;

            expect(estimateNameControl.errors).toBeDefined();
            expect(component.showWarningForInvalidEstimateName).toBe(true);
          }
        );

      using
        .cases([''], [' '], [null], [undefined])
        .it(
          'estimateName should not show warning when estimate name is empty, empty with space, null or undefined and create button/enter is not pressed',
          (estimateName) => {
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            fixture.detectChanges();

            const estimateNameControl = component.estimateForm.get('estimateName');
            estimateNameControl.setValue(estimateName);

            expect(estimateNameControl.errors).toBeDefined();
            expect(component.showWarningForInvalidEstimateName).toBeFalsy();
          }
        );
    });

    describe('get() showWarningForInvalidMeasurementUnits', () => {
      using
        .cases([''], [null], [undefined])
        .it(
          'measurementUnits should show required error message when measurement units field radio buttons are not selected during estimate creation',
          (measurementUnits) => {
            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.isCHLicense$ = of(false);
            stateServiceStub.isUkLicense$ = of(false);
            stateServiceStub.companySettings$ = of(<any>{ region: 'CA', industry: 'Mechanical' });
            const fixture = TestBed.createComponent(ManageEstimateComponent);
            const component = fixture.componentInstance;
            component.isNewEstimate = true;
            fixture.detectChanges();

            const measurementUnitsControl = component.estimateForm.get('measurementUnits');
            measurementUnitsControl.setValue(measurementUnits);
            component.isOnSubmit = true;

            expect(measurementUnitsControl.errors).toBeDefined();
            expect(component.showWarningForInvalidMeasurementUnits).toBe(true);
          }
        );
    });

    describe('onDestroy', () => {
      it('should set isAlive=false', () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        component.isAlive = true;
        component.ngOnDestroy();

        expect(component.isAlive).toBeFalsy();
      });
    });

    it('should have whitespace validator on empty name in form control', fakeAsync(() => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: '',
        contentLanguageSelector: '',
        projectSelector: null,
        industry: null,
      });

      fixture.detectChanges();
      tick();

      const control = component.estimateForm.controls['estimateName'];
      const estimateNameValidator = control.validator(control);
      expect(estimateNameValidator).toEqual({ whitespace: true });
    }));

    it('should have whitespace validator on name in form control', fakeAsync(() => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: 'name',
        contentLanguageSelector: '',
        projectSelector: null,
        industry: null,
      });

      fixture.detectChanges();
      tick();

      const control = component.estimateForm.controls['estimateName'];
      const estimateNameValidator = control.validator(control);
      expect(estimateNameValidator).toEqual(null);
    }));
  });

  describe('isEstimateDataFormInvalid', () => {
    it('should return true when MCAA is not valid and creating a new estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      fixture.detectChanges();

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when MCAA is valid and creating a new estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when form is invalid and creating a new estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when form is valid and creating a new estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when updating a estimate from TrimbleLabour to MCAALabour and MCAA is invalid', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
      component.isNewEstimate = false;
      component.currentLaborUnit = LaborUnits.MCAALabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when updating a estimate from TrimbleLabour to MCAALabour and MCAA is valid', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
      component.isNewEstimate = false;
      component.currentLaborUnit = LaborUnits.MCAALabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when form is invalid and editing an estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
      component.isNewEstimate = false;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when form is valid and editing an estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
      component.isNewEstimate = false;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when selected project is invalid and isProjectRequired is true and isCreateNewProjectOption is false', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.projectId = null;
      component.isProjectRequired = true;
      component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: false });

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when selected project is invalid and isProjectRequired is false', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.projectId = '1';
      component.isProjectRequired = false;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return false when selected project is valid, isProjectRequired is true and isCreateNewProjectOption is true', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.selectedProjectId = '1';
      component.isProjectRequired = true;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: true });

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });
  });

  describe('setAllowedLaborUnits', () => {
    it('should show Trimble Labor as an option in Labor Units if NA Mechanical settings on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setAllowedLaborUnits(true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if NA Mechanical settings on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setAllowedLaborUnits(true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour and CHLabour as labor units options on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setAllowedLaborUnits(true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
      expect(component.allowedLaborUnits).not.toContain('CHLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if NA Electrical settings on create', () => {
      const expected = DiscriminatorIndustry.Electrical;
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setAllowedLaborUnits(true);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if NA Electrical settings on create', fakeAsync(async () => {
      const expected = DiscriminatorIndustry.Electrical;
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setAllowedLaborUnits(true);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));

    it('should show Trimble Labor as an option in Labor Units if edited estimate is NA Mechanical settings on edit', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: DiscriminatorIndustry.Electrical });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.industry = DiscriminatorIndustry.Mechanical;
      fixture.detectChanges();

      component.setAllowedLaborUnits(false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if edited estimate is NA Mechanical settings on edit', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.industry = DiscriminatorIndustry.Mechanical;
      fixture.detectChanges();

      component.setAllowedLaborUnits(false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour and CHLabour as labor units options when editing an NA estimate on edit', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.industry = DiscriminatorIndustry.Mechanical;
      fixture.detectChanges();

      component.setAllowedLaborUnits(false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
      expect(component.allowedLaborUnits).not.toContain('CHLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if editing a NA Electrical estimate on edit', () => {
      const expected = DiscriminatorIndustry.Electrical;
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;
      fixture.detectChanges();

      component.setAllowedLaborUnits(false);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if editing a NA Electrical estimate on edit', fakeAsync(async () => {
      const expected = DiscriminatorIndustry.Electrical;
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;

      fixture.detectChanges();

      component.setAllowedLaborUnits(false);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));
  });

  describe('MCAA', () => {
    it('should set isValidMCAA to false if MCAA token is invalid', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.isMCAAValid).toBeFalsy();
    });

    it('should set isValidMCAA to true if MCAA token is valid', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.isMCAAValid).toBeTruthy();
    });
  });

  describe('showWarningForInvalidMCAAToken', () => {
    it('should not show MCAA warning when editing an estimate with MCAALabour already saved', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateViewModel = new HcuiEstimateViewModel('testUser');
      component.estimateViewModel.name = 'testEstimate';
      component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
      component.isNewEstimate = false;

      const result = component.showWarningForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA warning when MCAA valid', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = true;

      const result = component.showWarningForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA warning when not on submit', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = false;

      const result = component.showWarningForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA warning when selected labour is not MCAALabour', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.isOnSubmit = true;

      const result = component.showWarningForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should show MCAA warning when MCAA is invalid', () => {
      const expectedResult = true;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = true;

      const result = component.showWarningForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getTranslatedLabor', () => {
    it('should translate MCAA Labor', () => {
      const expectedTranslation = 'MCAA Labour';
      const testLaborUnit = LaborUnits.MCAALabor;
      const translateService = TestBed.inject(TranslocoService);
      spyOn(translateService, 'translateObject')
        .withArgs('mepEstimates.createNewProject' as any)
        .and.returnValue({ createProject: 'CreateProject' } as any);
      const translateSpy = spyOn(translateService, 'translate')
        .withArgs('mepEstimates.estimates.mcaaLaborTranslationKey')
        .and.returnValue(expectedTranslation);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslatedLabor(testLaborUnit);

      expect(translateSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedTranslation);
    });

    it('should translate Trimble Labor', () => {
      const expectedTranslation = 'Trimble Labour';
      const testLaborUnit = LaborUnits.TrimbleLabor;
      const translateService = TestBed.inject(TranslocoService);
      spyOn(translateService, 'translateObject')
        .withArgs('mepEstimates.createNewProject' as any)
        .and.returnValue({ createProject: 'CreateProject' } as any);
      const translateSpy = spyOn(translateService, 'translate')
        .withArgs('mepEstimates.estimates.trimbleLaborTranslationKey')
        .and.returnValue(expectedTranslation);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslatedLabor(testLaborUnit);

      expect(translateSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedTranslation);
    });
  });

  it('applicationId$ should return type of the application', () => {
    const stateService = TestBed.inject(StateService);
    stateService.applicationId$ = of(ApplicationType.Mep);

    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    stateService.applicationId$.subscribe((data) => {
      expect(component.applicationId).toEqual(data);
    });
  });

  describe('allUserProjects', () => {
    it('should load all projects', () => {
      const expectedProjects: any[] = [
        {
          name: 'Project 1',
          startDate: new Date(2021, 4, 3),
          endDate: new Date(2021, 7, 4),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 21),
          createdOn: new Date(2021, 6, 21),
          modifiedBy: 'Ken Adams',
        },
        {
          name: 'Project 2',
          startDate: new Date(2020, 11, 4),
          endDate: new Date(2021, 3, 31),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 22),
          createdOn: new Date(2021, 6, 22),
          modifiedBy: 'Ken Adams',
        },
        {
          name: 'Westminster Building',
          startDate: new Date(2021, 6, 4),
          endDate: new Date(2021, 7, 4),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 20),
          createdOn: new Date(2021, 6, 20),
          modifiedBy: 'Ken Adams',
        },
      ];

      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.applicationId$ = of(ApplicationType.Mep);

      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projects).not.toBeNull();
      expect(component.projects).toEqual(expectedProjects);
    });

    it('should order the projects', () => {
      const expectedProjects: any[] = [
        {
          name: 'Project 1',
          startDate: new Date(2021, 4, 3),
          endDate: new Date(2021, 7, 4),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 21),
          createdOn: new Date(2021, 6, 21),
          modifiedBy: 'Ken Adams',
        },
        {
          name: 'Project 2',
          startDate: new Date(2020, 11, 4),
          endDate: new Date(2021, 3, 31),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 22),
          createdOn: new Date(2021, 6, 22),
          modifiedBy: 'Ken Adams',
        },
        {
          name: 'Westminster Building',
          startDate: new Date(2021, 6, 4),
          endDate: new Date(2021, 7, 4),
          lastVisited: new Date(2021, 6, 25),
          modifiedOn: new Date(2021, 6, 20),
          createdOn: new Date(2021, 6, 20),
          modifiedBy: 'Ken Adams',
        },
      ];

      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.applicationId$ = of(ApplicationType.Mep);

      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projects).not.toBeNull();
      expect(component.projects).toEqual(expectedProjects);
    });
  });

  describe('showWarningForInvalidProject', () => {
    it('should show warning when project selection is invalid, project selection is required, onSubmit is true and create new project options is not selected', () => {
      const expectedResult = true;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = null;
      component.isProjectRequired = true;
      component.isOnSubmit = true;
      component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: false });

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is invalid, project selection is required, onSubmit is true and create new project options is selected', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = null;
      component.isProjectRequired = true;
      component.isOnSubmit = true;
      component.estimateForm.get('projectSelector').setValue({ isCreateNewProjectOption: true });

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is invalid, project selection is required and onSubmit is false', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = null;
      component.isProjectRequired = true;
      component.isOnSubmit = false;

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is invalid, project selection is not required and onSubmit is false', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = null;
      component.isProjectRequired = true;
      component.isOnSubmit = false;

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is invalid, project selection is not required and onSubmit is true', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = null;
      component.isProjectRequired = false;
      component.isOnSubmit = true;

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is valid, project selection is required and onSubmit is false', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = '1';
      component.isProjectRequired = true;
      component.isOnSubmit = false;

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });

    it('should not show warning when project selection is valid, project selection is not required and onSubmit is true', () => {
      const expectedResult = false;
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.projectId = '1';
      component.isProjectRequired = false;
      component.isOnSubmit = true;

      const result = component.showWarningForInvalidProject;

      expect(result).toEqual(expectedResult);
    });
  });

  describe('onSelectionChanged', () => {
    it('should set projectId to the selected value isNewEstimate=false', () => {
      const expectedResult = 'testId';
      const testData = {
        id: 'testId',
        name: 'nameTest',
        description: 'testDescription',
        startDate: '',
        endDate: '',
        licenseId: '17892',
      };
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = false;

      component.onSelectionChanged(testData);

      expect(component.selectedProjectId).toEqual(expectedResult);
    });

    it('should set projectId to the selected value when isNewEstimate=true', () => {
      const expectedResult = 'testId';
      const testData = {
        id: 'testId',
        name: 'nameTest',
        description: 'testDescription',
        startDate: '',
        endDate: '',
        licenseId: '17892',
      };
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewEstimate = true;

      component.onSelectionChanged(testData);

      expect(component.selectedProjectId).toEqual(expectedResult);
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it('should set the selected project to undefined, update the value of the select project to the create new project option and close the control', () => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateProjectSelector = <any>{
        close() {},
      };
      const closeSpy = spyOn(component.estimateProjectSelector, 'close');

      fixture.detectChanges();

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProjectId).toBeUndefined();
      expect(component.estimateForm.get('projectSelector').value).toEqual(component.createNewProjectOption);
      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('onIndustryChanged', () => {
    [
      { isMechanicalNA: true, expected: LaborUnits.MCAALabor },
      { isMechanicalNA: false, expected: LaborUnits.TrimbleLabor },
    ].forEach((value) => {
      it(`should determine if the estimate is north America Mechanical, the current labor unit and call `, () => {
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setIsMechanicalNA').and.callFake(() => {
          component.isMechanicalNA = value.isMechanicalNA;
        });
        spyOn(component, 'setAllowedLaborUnits');
        fixture.detectChanges();

        component.onIndustryChanged({ type: DiscriminatorIndustry.Electrical });

        expect(component.currentLaborUnit).toEqual(value.expected);
        expect(component.setIsMechanicalNA).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
        expect(component.setAllowedLaborUnits).toHaveBeenCalledWith(true);
      });
    });
  });

  it('MCAA token validation should happen based on the type of application', () => {
    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.applicationId = ApplicationType.Mep;
    component.currentLaborUnit = LaborUnits.MCAALabor;
    component.isNewEstimate = true;

    expect(component.isEstimateDataFormInvalid()).toBeTruthy();

    spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
    component.applicationId = ApplicationType.LiveCount;

    expect(component.isEstimateDataFormInvalid()).toBeFalsy();
  });
});
