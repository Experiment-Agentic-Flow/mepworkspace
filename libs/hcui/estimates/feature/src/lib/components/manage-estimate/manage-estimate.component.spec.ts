import { getDebugNode } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Estimate, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SelectEstimateComponent } from '../select-estimate/select-estimate.component';
import { ManageEstimateComponent } from './manage-estimate.component';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';

describe('ManageEstimateComponent', () => {
  let component: ManageEstimateComponent;
  let fixture: ComponentFixture<ManageEstimateComponent>;
  let licenseApi: LicenseApi;

  beforeEach(async () => {
    licenseApi = MockService(LicenseApi);
    licenseApi.getFeatureFlagStatus = () => of(false);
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
      companySettings$: of(<CompanySettings>{ region: 'US', industry: 'Mechanical' }),
      featureFlagData$: of({
        TruEst_DEV_DuplicateEstimate: false,
        TruEst_DEV_EstimateLevelWBS: false,
      }),
      estimateWbsReferenceTrees$: EMPTY,
      featureMCAALabor$: EMPTY,
      mcaaAuthDetails$: of({}),
      applicationId$: of(),
      get allUserProjects$() {
        return of(allUserProjects);
      },
      setProjectId(id: string) { },
      trimbleConnectLicenseId$: EMPTY,
      userId$: EMPTY,
      customerForest$: EMPTY,
    };

    const estimatesFacadeStub = {
      createEstimate() { },
      editEstimate() { },
      manageEstimateWithNewProject() { },
      createEstimateJob() { },
      isActionResultSuccessfull$: of(true),
    };

    await TestBed.configureTestingModule({
      declarations: [ManageEstimateComponent, MockDirective(SpinnerDirective), MockComponent(SelectEstimateComponent)],
      imports: [
        DevExtremeModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(NgSelectModule),
      ],
      providers: [
        { provide: LicenseApi, useValue: licenseApi },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    spyOn(_localStorage, 'getItem');
    spyOn(_localStorage, 'setItem');
  });

  function initComponent() {
    fixture = TestBed.createComponent(ManageEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    [
      { industry: DiscriminatorIndustry.Mechanical, isUKLicense: false, result: true },
      { industry: DiscriminatorIndustry.Mechanical, isUKLicense: true, result: false },
      { industry: DiscriminatorIndustry.Mechanical, isUKLicense: true, result: false },
      { industry: DiscriminatorIndustry.Electrical, isUKLicense: false, result: false },
      { industry: DiscriminatorIndustry.Electrical, isUKLicense: true, result: false },
    ].forEach((value) => {
      it(`should set isMechanicalNA to ${value.result} when industry is ${value.industry} and isUKLicense is ${value.isUKLicense} `, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: value.industry });
        stateServiceStub.isUkLicense$ = of(value.isUKLicense);
        initComponent();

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
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          selectedIndustries: value.arrayValue,
        });
        stateServiceStub.isUkLicense$ = of(false);
        initComponent();

        expect(component.availableIndustries).toEqual([
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        ]);
      });
    });

    [
      {
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical,
        result: [{ type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' }],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Mechanical,
        result: [{ type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' }],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Electrical,
        result: [
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        ],
      },
      {
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical,
        result: [
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        ],
      },
    ].forEach((value) => {
      it(`should set availableIndustries to the industries the customer has selected as used in their organisation, these will appear in the order of the DiscriminatorIndustry enum`, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          selectedIndustries: value.selectedIndustries,
        });
        stateServiceStub.isUkLicense$ = of(false);
        initComponent();

        expect(component.availableIndustries).toEqual(value.result);
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true AND not found in local storage`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });
      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it(`should set currentIndustry to the previously used industry when selectIndustryEnabled is true`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ type: 'Mechanical', name: 'mepEstimates.industry.mechanical' })
      );

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Mechanical,
        name: 'mepEstimates.industry.mechanical',
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true BUT previously used industry isn't available`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).and.returnValue(
        JSON.stringify({ type: 'Another', name: 'mepEstimates.industry.another' })
      );

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it(`should not allow HVAC if feature flag is false`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.Mechanical,
          DiscriminatorIndustry.HVAC,
        ],
      });
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.featureFlagData$ = of({ TruEst_HVAC: false }) as any;

      initComponent();
      expect(component.availableIndustries).toEqual([
        { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
      ]);
    });

    it(`should allow HVAC if feature flag is true`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.Mechanical,
          DiscriminatorIndustry.HVAC,
        ],
      });
      stateServiceStub.isUkLicense$ = of(false);

      stateServiceStub.featureFlagData$ = of({ TruEst_HVAC: true }) as any;

      initComponent();

      expect(component.availableIndustries).toEqual([
        { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        { type: DiscriminatorIndustry.HVAC, name: 'mepEstimates.industry.hvac' },
      ]);
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is false`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
      });
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      spyOn(component, 'setAvailableIndustries').and.callFake(() => {
        component.availableIndustries = [
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: DiscriminatorIndustry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it('should set customerForest', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const expectedCustomerForest = 'customerForest11';
      stateServiceStub.customerForest$ = of(expectedCustomerForest);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      expect(component.customerForest).toEqual(expectedCustomerForest);
    });
  });

  it('should set default isOnSubmit = false', () => {
    initComponent();

    expect(component.isOnSubmit).toBeFalsy();
  });

  it('should set default isAlive = true', () => {
    initComponent();

    expect(component.isAlive).toBeTruthy();
  });

  it('should set referenceWbsTreeListForRegion when creating the component', () => {
    const referenceData: WbsReferenceData[] = [
      <any>{
        color: 'red',
        treeId: 'treeId',
        treeName: 'WorkBreakdown',
        industry: DiscriminatorIndustry.Electrical,
      },
    ];
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
    initComponent();

    expect(component.referenceWbsTreeListForRegion).toEqual(referenceData);
  });

  it('should set createNewProjectOption', () => {
    initComponent();

    expect((<any>component.createNewProjectOption).isCreateNewProjectOption).toBeTruthy();
  });

  describe('Labor Units', () => {
    it('should show Labor Units control for UK license and featureFlagMultipleLaborColumns is true', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      licenseApi.getFeatureFlagStatus = () => of(true);

      initComponent();
      component.isPopUpVisible = true;
      component.estimateViewModel = {} as HcuiEstimateViewModel;
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();
      spyOn(component, 'setAllowedLaborUnits');

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).not.toBeNull();
    });

    it('should show Labor Units control for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      initComponent();
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.TrimbleLabor,
      } as HcuiEstimateViewModel;
      component.isPopUpVisible = true;
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields');
      spyOn(component, 'setAllowedLaborUnits');
      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: HTMLElement = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).not.toBeNull();
    });

    it('should not show Labor Units control for UK license and featureFlagMultipleLaborColumns is false', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);

      initComponent();
      component.isPopUpVisible = true;
      component.estimateViewModel = {} as HcuiEstimateViewModel;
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

    it('should isNECALabor', () => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;
      expect(component.isNECALabor(LaborUnits.NECANormal)).toEqual(true);
      expect(component.isNECALabor(LaborUnits.NECADifficult)).toEqual(true);
      expect(component.isNECALabor(LaborUnits.NECAVeryDifficult)).toEqual(true);
      expect(component.isNECALabor(LaborUnits.TrimbleLabor)).toEqual(false);
    });
  });

  describe('Measurements Units', () => {
    it('should not show Measurements Units for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);

      initComponent();
      component.isPopUpVisible = true;
      component.estimateViewModel = {} as HcuiEstimateViewModel;
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: HTMLElement = popupInstance.instance.content();
      const element = content.querySelector('#imperialUnit');
      expect(element).toBeNull();
    });

    it('should show Measurements Units for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      initComponent();
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.TrimbleLabor,
      } as HcuiEstimateViewModel;
      component.isPopUpVisible = true;
      spyOn(component, 'setDefaultValues');
      spyOn(component, 'mapViewModelToFormFields').and.returnValue();
      spyOn(component, 'setAllowedLaborUnits');

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: HTMLElement = popupInstance.instance.content();
      const element = content.querySelector('#UsScale');
      expect(element).not.toBeNull();
    });
  });

  describe('selectedProject', () => {
    it('should set validation on projectSelector when isProjectRequired = true', () => {
      initComponent();
      component.isProjectSelectionEnabled = true;
      component.isProjectRequired = true;
      fixture.detectChanges();

      const estimateprojectSelectControl = component.estimateForm.get('projectSelector');
      estimateprojectSelectControl.setValue(null);
      component.isOnSubmit = true;

      expect(estimateprojectSelectControl.errors).toBeDefined();
    });

    it('should not set validation on projectSelector when isProjectRequired = false', () => {
      initComponent();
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
        initComponent();
        spyOn(component.close, 'emit');

        component.closePopUp();

        expect(component.close.emit).toHaveBeenCalledWith(false);
      });

      it('should reset the values in the form', () => {
        initComponent();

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
        initComponent();

        component.closePopUp();

        expect(component.currentStatus).toBeNull();
        expect(component.currentIndustry).toBeNull();
      });

      it('should set currentLaborUnit to null', () => {
        initComponent();

        component.closePopUp();

        expect(component.currentLaborUnit).toBeNull();
      });

      it('should set isOnSubmit to false', () => {
        initComponent();

        component.isOnSubmit = true;
        component.closePopUp();

        expect(component.isOnSubmit).toBe(false);
      });
    });

    describe('setDefaultValues', () => {
      it('should set currentMeasuringUnit to metric for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(true);
        initComponent();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it(`should set currentMeasuringUnit to imperial for US user`, () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        initComponent();

        const expectedResult = 'UsScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it(`should not preselect a measurement system for CA user`, () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'CA', industry: 'Mechanical' });
        initComponent();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        const expectedResult = undefined;

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it('should set currentStatus to default values', () => {
        initComponent();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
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
        initComponent();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        const expectedResult = { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' };
        fixture.detectChanges();

        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.currentIndustry).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to Trimble labour for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'UK', industry: 'Mechanical' });
        initComponent();
        const expectedResult = LaborUnits.TrimbleLabor;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });
        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to MCAA labour for MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        initComponent();
        const expectedResult = LaborUnits.MCAALabor;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.isMechanicalNA = true;
        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to Trimble labour when not MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Electrical' });
        initComponent();
        const expectedResult = LaborUnits.TrimbleLabor;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set `measurementUnits` control value to null/undefined for Canadian user', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);

        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'CA', industry: 'Mechanical' });
        initComponent();
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.estimateForm.get('measurementUnits').value).toBeUndefined();
      });

      it('should set projectSelector to createNewProject when projectSelection is enabled', () => {
        initComponent();
        component.isProjectSelectionEnabled = true;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.selectedProject).toEqual(component.createNewProjectOption);
      });

      it('should set projectSelector to undefined when projectSelection is disabled', () => {
        initComponent();
        component.isProjectSelectionEnabled = false;
        spyOn(component, 'setAvailableIndustries').and.callFake(() => {
          component.availableIndustries = [
            { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: DiscriminatorIndustry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.estimateForm.get('projectSelector').value).toBeNull();
      });

      it('should set estimateSelector to last created estimate Id when exist on local storage lastCreatedEstimateId and is copyFromEstimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_DuplicateEstimate: true,
        });
        const trimbleConnectLicenseId = 'connectlicenseid1';
        stateServiceStub.trimbleConnectLicenseId$ = of(trimbleConnectLicenseId);
        const userId = 'userId1';
        stateServiceStub.userId$ = of(userId);
        initComponent();

        const _localStorage = Object.getPrototypeOf(localStorage);
        (_localStorage.getItem as jasmine.Spy)
          .withArgs('lastCreatedEstimateId-userId1')
          .and.returnValue('selectedEstimateId')
          .withArgs('lastIndustrySelected')
          .and.returnValue(JSON.stringify({ type: 'Mechanical', name: 'mepEstimates.industry.mechanical' }));

        component.setDefaultValues();

        expect(component.selectedTemplateEstimateInfo).toEqual({ id: 'selectedEstimateId' } as HcuiEstimateViewModel);
      });
    });

    describe('onShowing', () => {
      it('should set selectedProjectId based on projectId when the project is found in the projects of the user', () => {
        initComponent();
        spyOn(component, 'setAllowedLaborUnits');
        spyOn(component, 'setDefaultValues');
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.projectId = 'testId';
        component.selectedProjectId = null;
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };
        component.onShowing();

        expect(component.selectedProjectId).toEqual('testId');
      });

      it('should call setDefaultValues for isNewEstimate = true', () => {
        initComponent();
        spyOn(component, 'setAllowedLaborUnits');
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;

        const setDefaulValuesSpy = spyOn(component, 'setDefaultValues');
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setDefaulValuesSpy).toHaveBeenCalledTimes(1);
      });

      it('should fill in the create estimate dialog if isNewEstimate = true and estimateviewmodel contains values', () => {
        initComponent();
        spyOn(component, 'setDefaultValues');
        component.isNewEstimate = true;
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
        } as HcuiEstimateViewModel;
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(component.estimateForm.controls['estimateName'].value).toEqual('testEstimate');
        expect(component.estimateForm.controls['estimateId'].value).toEqual('testId');
      });

      it('should call setAllowedLaborUnits for isNewEstimate = true', () => {
        initComponent();
        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        spyOn(component, 'setDefaultValues').and.returnValue();
        spyOn(component, 'mapViewModelToFormFields').and.returnValue();

        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits');
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).toHaveBeenCalledTimes(1);
      });

      it('should call mapViewModelToFormFields for isNewEstimate = false', () => {
        initComponent();
        spyOn(component, 'setAllowedLaborUnits');
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        const mapViewModelToFormFieldsSpy = spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(mapViewModelToFormFieldsSpy).toHaveBeenCalledTimes(1);
      });

      it('should call setAllowedLaborUnits for isNewEstimate = false', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(false);
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits');
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).toHaveBeenCalledTimes(1);
      });

      it('should not call setAllowedLaborUnits for uk licence and featureFlagMultipleLaborColumns false ', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);       

        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits');
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).not.toHaveBeenCalled();
        
        expect(component.allowedLaborUnits).toEqual([])
      });

      it('should call setAllowedLaborUnits for uk licence and featureFlagMultipleLaborColumns true ', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);  
       licenseApi.getFeatureFlagStatus = () => of(true);     

        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        spyOn(component, 'mapViewModelToFormFields').and.returnValue();
        
        const laborList =  [LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3];
        const setAllowedLaborUnitsSpy = spyOn(component, 'setAllowedLaborUnits').and.callFake(()=> component.allowedLaborUnits = laborList);
        component.currentIndustry = { type: DiscriminatorIndustry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setAllowedLaborUnitsSpy).toHaveBeenCalledTimes(1);
        
        expect(component.allowedLaborUnits).toBe(laborList)
      });
    });

    describe('mapViewModelToFormFields', () => {
      it('should set form fields based on estimateViewModel fields', () => {
        const translateService = TestBed.inject(TranslocoService);
        spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.status' as any)
          .and.returnValue({ won: 'Won' } as any)
          .withArgs('mepEstimates.selectProject' as any)
          .and.returnValue('Select project' as any)
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue('Create project' as any)
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);

        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isProjectSelectionEnabled = true;
        component.projects = [
          {
            id: '1',
            name: 'test',
            description: '',
            startDate: '',
            endDate: '',
          },
          {
            id: '2',
            name: 'test2',
            description: '',
            startDate: '',
            endDate: '',
          },
        ] as ProjectResponse[];
        component.selectedProjectId = '2';

        component.mapViewModelToFormFields();

        expect(component.estimateForm.controls['estimateName'].value).toEqual('testEstimate');
        expect(component.estimateForm.controls['estimateId'].value).toEqual('testId');
        expect(component.currentStatus).toEqual({ type: 'won', name: 'Won' });
        expect(component.estimateForm.controls['submitDate'].value).toEqual(date);
        expect(component.currentLaborUnit).toEqual(LaborUnits.TrimbleLabor);
        expect(component.estimateForm.controls['measurementUnits'].value).toEqual('MetricScale');

        expect(component.availableIndustries).toEqual([
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: DiscriminatorIndustry.Electrical,
          name: 'mepEstimates.industry.electrical',
        });

        expect(component.selectedProject.id).toEqual('2');
      });

      it('should set form fields based on estimateViewModel fields - no projectId set', () => {
        const translateService = TestBed.inject(TranslocoService);
        spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.status' as any)
          .and.returnValue({ won: 'Won' } as any)
          .withArgs('mepEstimates.selectProject' as any)
          .and.returnValue('Select project' as any)
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue('Create project' as any)
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isProjectSelectionEnabled = true;
        component.projects = [
          {
            id: '1',
            name: 'test',
            description: '',
            startDate: '',
            endDate: '',
          },
          {
            id: '2',
            name: 'test2',
            description: '',
            startDate: '',
            endDate: '',
          },
        ] as ProjectResponse[];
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
          { type: DiscriminatorIndustry.Electrical, name: 'mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: DiscriminatorIndustry.Electrical,
          name: 'mepEstimates.industry.electrical',
        });
      });

      it('should set selectedProject in the Select Project dropdown of the form with the user project to which the edited estimation belongs if the selectedProject is found in the projects of the user', () => {
        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isProjectSelectionEnabled = true;
        component.projects = [
          {
            id: '1',
            name: 'test1',
          },
          {
            id: '2',
            name: 'test2',
          },
        ] as ProjectResponse[];
        component.selectedProjectId = '1';

        component.mapViewModelToFormFields();

        expect(component.selectedProject.id).toEqual('1');
        expect(component.selectedProject.name).toEqual('test1');
      });

      it('should not set any selectedProject in the Select Project dropdown of the form if the edited estimation does not belong to any project', () => {
        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isProjectSelectionEnabled = true;
        component.projects = [
          {
            id: '1',
            name: 'test1',
          },
          {
            id: '2',
            name: 'test2',
          },
        ] as ProjectResponse[];
        component.selectedProjectId = 'noproject';

        component.mapViewModelToFormFields();

        expect(component.selectedProject).toBeUndefined();
      });

      it('should set selectedProject in the Select Project dropdown of the form with Project without access if the edited estimation belongs to a project that is not found in the projects of the user', () => {
        const translateService = TestBed.inject(TranslocoService);
        spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue({} as any)
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({} as any)
          .withArgs('mepEstimates.status' as any)
          .and.returnValue({} as any);
        const translateSpy = spyOn(translateService, 'translate')
          .withArgs('mepEstimates.estimates.editEstimate', undefined, 'en')
          .and.returnValue('')
          .withArgs('mepEstimates.industry.mechanical')
          .and.returnValue('')
          .withArgs('mepEstimates.industry.electrical')
          .and.returnValue('')
          .withArgs('mepEstimates.cancel', undefined, 'en')
          .and.returnValue('')
          .withArgs('mepEstimates.estimates.save', undefined, 'en')
          .and.returnValue('')
          .withArgs('mepEstimates.notInvitedToProject')
          .and.returnValue('Project without access');

        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isProjectSelectionEnabled = true;
        component.projects = [
          {
            id: '1',
            name: 'test',
          },
          {
            id: '2',
            name: 'test2',
          },
        ] as ProjectResponse[];
        component.selectedProjectId = '3';
        const projectWithoutAccessOption: Partial<ProjectResponse> = {
          id: '3',
          name: 'Project without access',
        };

        component.mapViewModelToFormFields();

        expect(component.selectedProject.id).toEqual(projectWithoutAccessOption.id);
        expect(component.selectedProject.name).toEqual(projectWithoutAccessOption.name);
        expect(translateSpy).toHaveBeenCalledWith('mepEstimates.notInvitedToProject');
      });
    });

    describe('onShown', () => {
      it('should set focus on name field', () => {
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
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
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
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
      it('should not close the dialog if the form is invalid', () => {
        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(true);
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);
        spyOn(component.close, 'emit');

        component.onSubmit();

        expect(component.close.emit).not.toHaveBeenCalledWith(false);
      });

      it('should call editEstimate from EstimatesFacade if the form is valid and is not a new estimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_DuplicateEstimate: false,
        });

        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');
        const editEstimateSpy = spyOn(estimatesFacade, 'editEstimate');

        initComponent();
        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.estimateViewModel = {
          name: 'EstimatorName',
          laborUnits: LaborUnits.TrimbleLabor,
          projectId: 'bbb',
        } as HcuiEstimateViewModel;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = false;
        component.projectId = 'bbb';
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

        component.onSubmit();

        expect(createEstimateSpy).not.toHaveBeenCalled();
        expect(editEstimateSpy).toHaveBeenCalledWith(component.estimateViewModel);
      });

      it('should call mapFormFieldsToViewModel() for isNewEstimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_DuplicateEstimate: false,
        });
        initComponent();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');
        spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');

        component.isNewEstimate = true;

        component.onSubmit();

        expect(component.mapFormFieldsToViewModel).toHaveBeenCalled();
      });

      it('should call manageEstimateWithNewProject if the form is valid and user creates estimate with Create New Project option', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);

        const estimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const manageEstimateWithNewProjectSpy = spyOn(estimateFacade, 'manageEstimateWithNewProject').and.callFake(
          () => { }
        );

        initComponent();
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = true;
        component.selectedProject = { isCreateNewProjectOption: true };

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

        component.onSubmit();

        expect(manageEstimateWithNewProjectSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          PendingEstimateMode.Create
        );
      });

      it('should call manageEstimateWithNewProject if the form is valid and user edits estimate with Create New Project option', () => {
        const estimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const manageEstimateWithNewProjectSpy = spyOn(estimateFacade, 'manageEstimateWithNewProject').and.callFake(
          () => { }
        );
        initComponent();
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = false;
        component.selectedProject = { isCreateNewProjectOption: true };

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);

        component.onSubmit();

        expect(manageEstimateWithNewProjectSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          PendingEstimateMode.Edit
        );
      });

      it('should store the selected industry in local storage if selectIndustryEnabled is true', () => {
        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');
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

      it('should show the component when isNewEstimate is true', () => {
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;

        component.isNewEstimate = true;
        component.isPopUpVisible = true;
        fixture.detectChanges();

        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const content: any = popupInstance.instance.content();

        const element = content.querySelector('mep-select-estimate');
        expect(element).toBeTruthy();
      });

      it(`should not show the component when isNewEstimate is false`, () => {
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          laborUnits: LaborUnits.TrimbleLabor,
          industry: DiscriminatorIndustry.Electrical,
        } as HcuiEstimateViewModel;
        component.isNewEstimate = false;
        component.isPopUpVisible = true;
        fixture.detectChanges();

        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const content: any = popupInstance.instance.content();

        const element = content.querySelector('mep-select-estimate');
        expect(element).toBeNull();
      });
    });

    describe('mapFormFieldsToViewModel', () => {
      it('should set fields to estimateViewModel when isNewEstimate is true', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);

        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        initComponent();
        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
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

        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        initComponent();
        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = {
          version: 2,
          projectId: 'initialValue',
        } as HcuiEstimateViewModel;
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

        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        initComponent();
        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        component.setDefaultValues();

        component.estimateViewModel = {
          version: 2,
          projectId: 'initialValue',
        } as HcuiEstimateViewModel;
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
        { region: 'CA', currency: Currency.USD },
        { region: 'UK', currency: Currency.GBP },
      ].forEach((testData) => {
        it(`should set currency based on ${testData.region}`, () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.companySettings$ = of(<CompanySettings>{ region: testData.region, industry: 'Mechanical' });
          initComponent();

          component.estimateForm.get('estimateName').setValue('test_estimate_name');
          component.estimateViewModel = {} as HcuiEstimateViewModel;
          component.currentStatus = { type: 'draft', name: 'Draft' };

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.currency).toEqual(testData.currency);
        });

        it('should call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(true);

          stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
          initComponent();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
          component.isNewEstimate = true;
          component.estimateViewModel = {} as HcuiEstimateViewModel;

          component.mapFormFieldsToViewModel();

          expect(component.setAppSettingsRequiredDataForNewEstimate).toHaveBeenCalled();
        });

        it('should not call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate = false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.isUkLicense$ = of(true);

          stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
          initComponent();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
          component.isNewEstimate = false;
          component.estimateViewModel = {} as HcuiEstimateViewModel;

          component.mapFormFieldsToViewModel();

          expect(component.setAppSettingsRequiredDataForNewEstimate).not.toHaveBeenCalled();
        });
      });
    });

    describe('setAppSettingsRequiredDataForNewEstimate', () => {
      it('should set industry, region on the estimateViewModel', () => {
        const referenceData = [
          <WbsReferenceData>{
            color: 'red',
            treeId: 'treeId',
            treeName: 'WorkBreakdown',
          },
        ];

        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);

        stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: 'Mechanical' });
        stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
        initComponent();
        component.estimateViewModel = {} as HcuiEstimateViewModel;

        component.setAppSettingsRequiredDataForNewEstimate();

        expect(component.estimateViewModel.industry).toEqual('Mechanical');
        expect(component.estimateViewModel.region).toEqual('US');
      });
    });

    it('should set workBreakdownTreeList on the estimateViewModel based on the current industry for the estimate when TruEst_DEV_EstimateLevelWBS is false', () => {
      const expectedEstimateIndustry = DiscriminatorIndustry.Mechanical;
      const expectedEstimateRegion = 'US';
      const referenceData: WbsReferenceData[] = [
        <any>{
          color: 'red',
          treeId: 'treeId1',
          treeName: 'WorkBreakdown',
          industry: DiscriminatorIndustry.Electrical,
          region: expectedEstimateRegion,
        },
        <any>{
          color: 'red',
          treeId: 'treeId2',
          treeName: 'WorkBreakdown',
          industry: expectedEstimateIndustry,
          region: expectedEstimateRegion,
        },
        <any>{
          color: 'red',
          treeId: 'treeId3',
          treeName: 'WorkBreakdown',
          industry: DiscriminatorIndustry.HVAC,
          region: expectedEstimateRegion,
        },
      ];

      const expectedWbsTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId2',
          name: 'WorkBreakdown',
        },
      ];

      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
      stateServiceStub.companySettings$ = of(<any>{ region: expectedEstimateRegion, industry: 'HVAC' });
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_DEV_EstimateLevelWBS: false });
      initComponent();
      component.estimateViewModel = {} as HcuiEstimateViewModel;
      component.currentIndustry = { type: expectedEstimateIndustry, name: expectedEstimateIndustry.toString() };

      component.setAppSettingsRequiredDataForNewEstimate();

      expect(component.estimateViewModel.industry).toEqual(expectedEstimateIndustry);
      expect(component.estimateViewModel.region).toEqual(expectedEstimateRegion);
      expect(component.estimateViewModel.workBreakdownTreeList).toEqual(expectedWbsTreeList);
    });

    it('should not set workBreakdownTreeList on the estimateViewModel when TruEst_DEV_EstimateLevelWBS is true', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureFlagData$ = of(<any>{ TruEst_DEV_EstimateLevelWBS: true });
      initComponent();
      component.estimateViewModel = {} as HcuiEstimateViewModel;

      component.setAppSettingsRequiredDataForNewEstimate();

      expect(component.estimateViewModel.workBreakdownTreeList).toEqual(undefined);
    });

    describe('get() showErrorForWhitespaceInvalidEstimateName', () => {
      using
        .cases([''], [' '], [null], [undefined])
        .it(
          'estimateName should show error when estimate name is empty, empty with space, null or undefined and create button/enter is pressed',
          (estimateName) => {
            initComponent();
            component.isNewEstimate = true;
            fixture.detectChanges();

            component.estimateForm.controls.estimateName.setValue(estimateName);
            component.isOnSubmit = true;

            expect(component.estimateForm.controls.estimateName.errors).toBeDefined();
            expect(component.estimateForm.controls.estimateName.errors.whitespace).toBeDefined();
            expect(component.showErrorForWhitespaceInvalidEstimateName).toBe(true);
          }
        );

      using
        .cases([''], [' '], [null], [undefined])
        .it(
          'estimateName should not show error when estimate name is empty, empty with space, null or undefined and create button/enter is not pressed',
          (estimateName) => {
            initComponent();

            const estimateNameControl = component.estimateForm.get('estimateName');
            estimateNameControl.setValue(estimateName);

            expect(estimateNameControl.errors).toBeDefined();
            expect(component.estimateForm.controls.estimateName.errors.whitespace).toBeDefined();
            expect(component.showErrorForWhitespaceInvalidEstimateName).toBeFalsy();
          }
        );

      it(`estimateName should not show error when estimate name error type is different than 'whitespace'`, () => {
        initComponent();

        component.estimateForm.controls.estimateName.setErrors({ required: true });

        expect(component.showErrorForWhitespaceInvalidEstimateName).toBeFalsy();
      });
    });

    describe('get() showErrorForInvalidCharactersInEstimateName', () => {
      it('estimateName should show error when estimate name has invalidCharactersInName and create button/enter was pressed', () => {
        initComponent();
        component.isNewEstimate = true;
        fixture.detectChanges();

        component.estimateForm.controls.estimateName.setErrors({ invalidCharactersInName: true });
        component.isOnSubmit = true;

        expect(component.showErrorForInvalidCharactersInEstimateName).toBe(true);
      });

      it('estimateName should not show error when estimate name in invalid and create button/enter was not pressed', () => {
        initComponent();

        component.estimateForm.controls.estimateName.setErrors({ invalidCharactersInName: true });
        component.isOnSubmit = false;

        expect(component.showErrorForInvalidCharactersInEstimateName).toBeFalsy();
      });

      it(`estimateName should not show error when estimate name error type is different than 'invalidCharactersInName'`, () => {
        initComponent();

        component.estimateForm.controls.estimateName.setErrors({ whitespace: true });

        expect(component.showErrorForInvalidCharactersInEstimateName).toBeFalsy();
      });
    });

    describe('get() showErrorForInvalidMeasurementUnits', () => {
      using
        .cases([''], [null], [undefined])
        .it(
          'measurementUnits should show required error message when measurement units field radio buttons are not selected during estimate creation',
          (measurementUnits) => {
            const stateServiceStub: StateService = TestBed.inject(StateService);

            stateServiceStub.isUkLicense$ = of(false);
            stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'CA', industry: 'Mechanical' });
            initComponent();
            component.isNewEstimate = true;
            fixture.detectChanges();

            const measurementUnitsControl = component.estimateForm.get('measurementUnits');
            measurementUnitsControl.setValue(measurementUnits);
            component.isOnSubmit = true;

            expect(measurementUnitsControl.errors).toBeDefined();
            expect(component.showErrorForInvalidMeasurementUnits).toBe(true);
          }
        );
    });

    describe('onDestroy', () => {
      it('should set isAlive=false', () => {
        initComponent();

        component.isAlive = true;
        component.ngOnDestroy();

        expect(component.isAlive).toBeFalsy();
      });
    });

    it('should have whitespace validator on empty name in form control', fakeAsync(() => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
      });
      initComponent();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: '',
        projectSelector: null,
        industry: null,
        estimateSelector: null,
      });

      fixture.detectChanges();
      tick();

      const control = component.estimateForm.controls['estimateName'];
      const estimateNameValidator = control.validator(control);
      expect(estimateNameValidator).toEqual({ whitespace: true });
    }));

    it('should have whitespace validator on name in form control', fakeAsync(() => {
      initComponent();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: 'name',
        projectSelector: null,
        industry: null,
        estimateSelector: null,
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

      initComponent();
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

      initComponent();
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

      initComponent();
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

      initComponent();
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

      initComponent();
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.TrimbleLabor,
      } as HcuiEstimateViewModel;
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

      initComponent();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.TrimbleLabor,
      } as HcuiEstimateViewModel;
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

      initComponent();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.MCAALabor,
      } as HcuiEstimateViewModel;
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

      initComponent();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.MCAALabor,
      } as HcuiEstimateViewModel;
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

      initComponent();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.projectId = null;
      component.isProjectRequired = true;
      component.selectedProject = { isCreateNewProjectOption: false };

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
      initComponent();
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

      initComponent();
      spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
      component.selectedProjectId = '1';
      component.isProjectRequired = true;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.selectedProject = { isCreateNewProjectOption: true };

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });
  });

  describe('setAllowedLaborUnits', () => {
    it('should show Trimble Labor as an option in Labor Units if NA Mechanical settings on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show NECA Labor as an option in Labor Units if Electrical Industry on create', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
      });
      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, true);

      expect(component.allowedLaborUnits.length).toBe(4);
      expect(component.allowedLaborUnits).toContain(LaborUnits.NECANormal);
      expect(component.allowedLaborUnits).toContain(LaborUnits.NECADifficult);
      expect(component.allowedLaborUnits).toContain(LaborUnits.NECAVeryDifficult);
    });

    it('should not show NECA Labor options on edit when editing and not set to NECA', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
      });
      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, false);

      expect(component.allowedLaborUnits).not.toContain(LaborUnits.NECANormal);
      expect(component.allowedLaborUnits).not.toContain(LaborUnits.NECADifficult);
      expect(component.allowedLaborUnits).not.toContain(LaborUnits.NECAVeryDifficult);
    });

    it('should show MCAA Labor as an option in Labor Units if NA Mechanical settings on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour as labor units options on create', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, true);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if NA Electrical settings on create', () => {
      const expected = DiscriminatorIndustry.Electrical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, true);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(4);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if NA Electrical settings on create', fakeAsync(async () => {
      const expected = DiscriminatorIndustry.Electrical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, true);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(4);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));

    it('should show Trimble Labor as an option in Labor Units if edited estimate is NA Mechanical settings on edit', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
      });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();
      component.estimateViewModel = {
        industry: DiscriminatorIndustry.Mechanical,
      } as HcuiEstimateViewModel;
      fixture.detectChanges();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if edited estimate is NA Mechanical settings on edit', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();
      component.estimateViewModel = {
        industry: DiscriminatorIndustry.Mechanical,
      } as HcuiEstimateViewModel;
      fixture.detectChanges();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show UKLabour as labor units options when editing an NA estimate on edit', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      initComponent();
      component.estimateViewModel = {
        industry: DiscriminatorIndustry.Mechanical,
      } as HcuiEstimateViewModel;
      fixture.detectChanges();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, false);

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if editing a NA Electrical estimate on edit', () => {
      const expected = DiscriminatorIndustry.Electrical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });
      initComponent();
      component.estimateViewModel = {
        industry: DiscriminatorIndustry.Electrical,
      } as HcuiEstimateViewModel;
      fixture.detectChanges();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, false);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if editing a NA Electrical estimate on edit', fakeAsync(async () => {
      const expected = DiscriminatorIndustry.Electrical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });
      initComponent();
      component.estimateViewModel = {
        industry: DiscriminatorIndustry.Electrical,
      } as HcuiEstimateViewModel;
      fixture.detectChanges();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, false);

      expect(component.currentIndustry.type).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));

    it('should show Trimble Labor/ Labour 1,Labour 2 and Labour 3 as options in Labor Units if TruEst_DEV_MultipleLaborColumns is true', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'US', industry: expected });

      stateServiceStub.isUkLicense$ = of(false);
      licenseApi.getFeatureFlagStatus = () => of(true);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Mechanical, true);

      expect(component.allowedLaborUnits.length).toBe(4);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
      expect(component.allowedLaborUnits).toContain('Labor 2');
      expect(component.allowedLaborUnits).toContain('Labor 3');
    });

    it('should show Trimble Labor/ Labour 1,Labour 2 and Labour 3 as options in Labor Units if TruEst_DEV_MultipleLaborColumns is true and isUkLicence is true and Electrical', () => {
      const expected = DiscriminatorIndustry.Mechanical;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<CompanySettings>{ region: 'UK', industry: expected });

      stateServiceStub.isUkLicense$ = of(true);
      licenseApi.getFeatureFlagStatus = () => of(true);
      initComponent();

      component.setAllowedLaborUnits(DiscriminatorIndustry.Electrical, true);

      expect(component.allowedLaborUnits.length).toBe(3);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
      expect(component.allowedLaborUnits).toContain('Labor 2');
      expect(component.allowedLaborUnits).toContain('Labor 3');
    })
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

      initComponent();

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

      initComponent();

      expect(component.isMCAAValid).toBeTruthy();
    });
  });

  describe('showErrorForInvalidMCAAToken', () => {
    it('should not show MCAA error when editing an estimate with MCAALabour already saved', () => {
      const expectedResult = false;
      initComponent();
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.MCAALabor,
      } as HcuiEstimateViewModel;
      component.isNewEstimate = false;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA error when MCAA valid', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = true;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA error when not on submit', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = false;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA error when selected labour is not MCAALabour', () => {
      const expectedResult = false;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });
      stateServiceStub.isUkLicense$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.isOnSubmit = true;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should show MCAA error when MCAA is invalid', () => {
      const expectedResult = true;
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });
      stateServiceStub.isUkLicense$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = true;

      const result = component.showErrorForInvalidMCAAToken;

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
        .and.returnValue({ createProject: 'CreateProject' } as any)
        .withArgs('mepEstimates.estimates.doNotCopy' as any)
        .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
      const translateSpy = spyOn(translateService, 'translate')
        .withArgs('mepEstimates.estimates.laborUnitNames.mcaaLabor')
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
        .and.returnValue({ createProject: 'CreateProject' } as any)
        .withArgs('mepEstimates.estimates.doNotCopy' as any)
        .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
      const translateSpy = spyOn(translateService, 'translate')
        .withArgs('mepEstimates.estimates.laborUnitNames.trimbleLabor')
        .and.returnValue(expectedTranslation);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslatedLabor(testLaborUnit);

      expect(translateSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedTranslation);
    });

    const luNECA = [LaborUnits.NECANormal, LaborUnits.NECADifficult, LaborUnits.NECAVeryDifficult];
    const luNECANameKeys = ['necaNormal', 'necaDifficult', 'necaVeryDifficult'];
    const luNECANames = ['NECA Normal', 'NECA Difficult', 'NECA Very Difficult'];
    luNECA.forEach((lu, index) => {
      it('should translate NECA Labor', () => {
        const expectedTranslation = luNECANames[index];
        const testLaborUnit = lu;
        const translateService = TestBed.inject(TranslocoService);
        spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue({ createProject: 'CreateProject' } as any)
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
        const translateSpy = spyOn(translateService, 'translate')
          .withArgs('mepEstimates.estimates.laborUnitNames.' + luNECANameKeys[index])
          .and.returnValue(expectedTranslation);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslatedLabor(testLaborUnit);

        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(expectedTranslation);
      });
    });

    [
      { expectedTranslation: 'Trimble Labour/Labour 1', translateKey: "trimbleLaborLabor1", laborUnit: LaborUnits.TrimbleLabor },
      { expectedTranslation: 'Labour 2', translateKey: "labor2", laborUnit: LaborUnits.Labor2 },
      { expectedTranslation: 'Labour 3', translateKey: "labor3", laborUnit: LaborUnits.Labor3 },
    ].forEach((testData) => {
      it(`should translate ${testData.expectedTranslation}`, () => {
        licenseApi.getFeatureFlagStatus = () => of(true);
        const testLaborUnit = testData.laborUnit;
        const translateService = TestBed.inject(TranslocoService);
        spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.createNewProject' as any)
          .and.returnValue({ createProject: 'CreateProject' } as any)
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
        const translateSpy = spyOn(translateService, 'translate')
          .withArgs(`mepEstimates.estimates.laborUnitNames.${testData.translateKey}`)
          .and.returnValue(testData.expectedTranslation);
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslatedLabor(testLaborUnit);

        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(testData.expectedTranslation);
      });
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

      initComponent();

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

      initComponent();
      expect(component.projects).not.toBeNull();
      expect(component.projects).toEqual(expectedProjects);
    });
  });

  describe('onSelectionChanged', () => {
    it(`should set projectId and selectedProject to the selected value and don't call 'setErrors' on estimateName when name is valid against special characters`, () => {
      const expectedResult = 'testId';
      const testData = {
        id: 'testId',
        name: 'nameTest',
        description: 'testDescription',
        startDate: '',
        endDate: '',
        licenseId: '17892',
      };
      initComponent();

      component.estimateForm.get('estimateName').setValue('estimate name');
      component.estimateForm.controls.estimateName.setErrors(null);
      const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

      component.onSelectionChanged(testData);

      expect(component.selectedProjectId).toEqual(expectedResult);
      expect(component.selectedProject).toEqual(testData);
      expect(estimateNameControlErrorsSpy).not.toHaveBeenCalled();
    });

    it(`should set projectId to the selected value and call 'setErrors' with 'invalidCharactersInName' on estimateName when name is invalid against special characters'`, () => {
      const expectedResult = 'testId';
      const testData = {
        id: 'testId',
        isCreateNewProjectOption: true,
      };
      initComponent();

      component.isProjectRequired = true;
      component.estimateForm.get('estimateName').setValue('invalid estimate <name');
      component.estimateForm.controls.estimateName.setErrors(null);
      const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

      component.onSelectionChanged(testData);

      expect(component.selectedProjectId).toEqual(expectedResult);
      expect(component.selectedProject).toEqual(testData);
      expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it('should set the selected project to undefined, update the value of the select project to the create new project option', () => {
      initComponent();

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProjectId).toBeUndefined();
      expect(component.selectedProject).toEqual(component.createNewProjectOption);
    });

    it(`should set the selected project to undefined, update the value of the select project to the create new project option
      and don't call 'setErrors' on estimateName when name is valid against special characters`, () => {
      initComponent();

      component.estimateForm.get('estimateName').setValue('estimate name');
      component.estimateForm.controls.estimateName.setErrors(null);
      const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProjectId).toBeUndefined();
      expect(component.selectedProject).toEqual(component.createNewProjectOption);
      expect(estimateNameControlErrorsSpy).not.toHaveBeenCalled();
    });

    it(`should set the selected project to undefined, update the value of the select project to the create new project option
      and call 'setErrors' on estimateName when name is invalid against special characters and exists previous error with key 'invalidCharactersInName'`, () => {
      initComponent();

      component.estimateForm.get('estimateName').setValue('invalid estimate <name');
      component.estimateForm.controls.estimateName.setErrors({ invalidCharactersInName: true });
      const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProjectId).toBeUndefined();
      expect(component.selectedProject).toEqual(component.createNewProjectOption);
      expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('onEstimateNameChanged', () => {
    describe('- validateInvalidCharactersInEstimateName', () => {
      [null, undefined, { someError: true }].forEach((previousError) => {
        [
          { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
          { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: false }, estimateName: 'valid name' },
          { isProjectRequired: false, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
          {
            isProjectRequired: false,
            selectedProject: { isCreateNewProjectOption: false },
            estimateName: 'valid name',
          },
          {
            isProjectRequired: false,
            selectedProject: { isCreateNewProjectOption: false },
            estimateName: 'invalid/ name',
          },
          { isProjectRequired: false, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
          { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: false }, estimateName: 'valid name' },
        ].forEach((testData) => {
          it(`should not call 'setErrors' on estimateName when: "isProjectRequired" = ${testData.isProjectRequired},
        "selectedProject.isCreateNewProjectOption" = ${testData.selectedProject?.isCreateNewProjectOption},
        "estimateName" = ${testData.estimateName}
        and doesn't exist previous error with key 'invalidCharactersInName'`, () => {
            initComponent();

            component.isProjectRequired = testData.isProjectRequired;
            component.selectedProject = testData.selectedProject;
            component.estimateForm.get('estimateName').setValue(testData.estimateName);
            component.estimateForm.controls.estimateName.setErrors(previousError);
            const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

            component.onEstimateNameChanged();

            expect(estimateNameControlErrorsSpy).not.toHaveBeenCalled();
          });
        });
      });

      [
        { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
        { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: false }, estimateName: 'valid name' },
        { isProjectRequired: false, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
        { isProjectRequired: false, selectedProject: { isCreateNewProjectOption: false }, estimateName: 'valid name' },
        {
          isProjectRequired: false,
          selectedProject: { isCreateNewProjectOption: false },
          estimateName: 'invalid/ name',
        },
        { isProjectRequired: false, selectedProject: { isCreateNewProjectOption: true }, estimateName: 'valid name' },
        { isProjectRequired: true, selectedProject: { isCreateNewProjectOption: false }, estimateName: 'valid name' },
      ].forEach((testData) => {
        it(`should call 'setErrors' on estimateName when: "isProjectRequired" = ${testData.isProjectRequired},
        "selectedProject.isCreateNewProjectOption" = ${testData.selectedProject?.isCreateNewProjectOption},
        "estimateName" = ${testData.estimateName}
        and exists previous error with key 'invalidCharactersInName'`, () => {
          initComponent();

          component.isProjectRequired = testData.isProjectRequired;
          component.selectedProject = testData.selectedProject;
          component.estimateForm.get('estimateName').setValue(testData.estimateName);
          component.estimateForm.controls.estimateName.setErrors({ invalidCharactersInName: true });
          const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

          component.onEstimateNameChanged();

          expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith(null);
        });
      });

      it(`should set 'invalidCharactersInName' error on estimateName when project is required and new project must be created and estimate name is invalid against special characters`, () => {
        initComponent();

        component.isProjectRequired = true;
        component.selectedProject = { isCreateNewProjectOption: true };
        component.estimateForm.get('estimateName').setValue('estimate n<ame');
        component.estimateForm.controls.estimateName.setErrors({ invalidCharactersInName: true });
        const estimateNameControlErrorsSpy = spyOn(component.estimateForm.controls.estimateName, 'setErrors');

        component.onEstimateNameChanged();

        expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
      });
    });
  });

  describe('onIndustryChanged', () => {
    it(`should determine if the estimate is north America Mechanical, the current labor unit and call `, () => {
      initComponent();
      spyOn(component, 'setIsMechanicalNA').and.callFake(() => {
        component.isMechanicalNA = true;
      });
      spyOn(component, 'setAllowedLaborUnits').and.callFake(() => {
        component.allowedLaborUnits = [LaborUnits.MCAALabor, LaborUnits.TrimbleLabor];
      });

      fixture.detectChanges();

      component.onIndustryChanged({ type: DiscriminatorIndustry.Electrical });

      expect(component.currentLaborUnit).toEqual(LaborUnits.MCAALabor);
      expect(component.setIsMechanicalNA).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
      expect(component.setAllowedLaborUnits).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical, true);
    });

    it(`should default labor to the first value available if the new industry does not support the previously selected unit`, () => {
      initComponent();
      spyOn(component, 'setIsMechanicalNA').and.callFake(() => {
        component.isMechanicalNA = true;
      });
      spyOn(component, 'setAllowedLaborUnits').and.callFake(() => {
        component.allowedLaborUnits = [LaborUnits.TrimbleLabor];
      });
      component.currentLaborUnit = LaborUnits.MCAALabor;

      fixture.detectChanges();

      component.onIndustryChanged({ type: DiscriminatorIndustry.Electrical });

      expect(component.setIsMechanicalNA).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical);
      expect(component.setAllowedLaborUnits).toHaveBeenCalledWith(DiscriminatorIndustry.Electrical, true);
      expect(component.currentLaborUnit).toEqual(LaborUnits.TrimbleLabor);
    });
  });

  it('should set doNotCopyFromEstimateOption', () => {
    const translateService = TestBed.inject(TranslocoService);
    spyOn(translateService, 'translateObject')
      .withArgs('mepEstimates.status' as any)
      .and.returnValue({ won: 'Won' } as any)
      .withArgs('mepEstimates.selectProject' as any)
      .and.returnValue('Select project' as any)
      .withArgs('mepEstimates.createNewProject' as any)
      .and.returnValue('Create project' as any)
      .withArgs('mepEstimates.estimates.doNotCopy' as any)
      .and.returnValue('Do not copy from Estimate' as any);

    initComponent();

    expect((<any>component.doNotCopyFromEstimateOption).name).toEqual('Do not copy from Estimate');
  });

  it('should set selectedTemplateEstimateInfo to the selected value on onEstimateSelectionChanged', () => {
    const selectedEstimate = {
      id: 'testId',
      name: 'estimateName',
    } as Estimate;

    initComponent();

    component.onEstimateSelectionChanged(selectedEstimate);

    expect(component.selectedTemplateEstimateInfo).toEqual(selectedEstimate);
  });

  it('should set selectedTemplateEstimateInfo with the doNotCopyFromEstimateOption when it is selected', () => {
    initComponent();

    component.onDoNotCopyFromEstimateOptionClicked();

    expect(component.selectedTemplateEstimateInfo).toEqual(component.doNotCopyFromEstimateOption);
  });

  describe('Create a new estimate with/without a template', () => {
    [
      { isNewEstimate: true, selectedEstimateForCopy: { id: 'id1', name: 'Estimate 1' } as HcuiEstimateViewModel },
      { isNewEstimate: true, selectedEstimateForCopy: null },
      { isNewEstimate: true, selectedEstimateForCopy: { id: null } as HcuiEstimateViewModel },
    ].forEach((testData) => {
      it('should call createEstimateJob function when the estimate is in the same project ', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateJobSpy = spyOn(estimatesFacade, 'createEstimateJob');
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<CompanySettings>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_EstimateLevelWBS: true,
        });
        const expectedCustomerForest = 'custForest11';
        stateServiceStub.customerForest$ = of(expectedCustomerForest);

        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);

        fixture.detectChanges();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.selectedTemplateEstimateInfo = testData.selectedEstimateForCopy;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = testData.isNewEstimate;

        component.onSubmit();

        expect(createEstimateJobSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          false,
          undefined,
          <any>{
            projectId: undefined,
          },
          testData.selectedEstimateForCopy?.id,
          expectedCustomerForest
        );
      });
    });

    [
      { isNewEstimate: true, selectedEstimateForCopy: { id: 'id1', name: 'Estimate 1' } as HcuiEstimateViewModel },
      { isNewEstimate: true, selectedEstimateForCopy: null },
      { isNewEstimate: true, selectedEstimateForCopy: { id: null } as HcuiEstimateViewModel },
    ].forEach((testData) => {
      it('should call createEstimateJob function when the estimate is in an existing project', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateJobSpy = spyOn(estimatesFacade, 'createEstimateJob');
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_EstimateLevelWBS: true,
        });
        const expectedCustomerForest = 'custForest11';
        stateServiceStub.customerForest$ = of(expectedCustomerForest);

        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        component.isProjectSelectionEnabled = true;
        component.isNewEstimate = testData.isNewEstimate;

        fixture.detectChanges();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.selectedTemplateEstimateInfo = testData.selectedEstimateForCopy;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        var selectedProject = {
          id: '112',
          name: 'project1',
        };
        component.selectedProject = selectedProject;
        component.selectedProjectId = selectedProject.id;

        component.onSubmit();

        expect(createEstimateJobSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          false,
          undefined,
          <any>{
            projectId: selectedProject.id,
          },
          testData.selectedEstimateForCopy?.id,
          expectedCustomerForest
        );
      });
    });

    [
      { isNewEstimate: true, selectedEstimateForCopy: { id: 'id1', name: 'Estimate 1' } as HcuiEstimateViewModel },
      { isNewEstimate: true, selectedEstimateForCopy: null },
      { isNewEstimate: true, selectedEstimateForCopy: { id: null } as HcuiEstimateViewModel },
    ].forEach((testData) => {
      it('should call createEstimateJob function when the estimate is in a new project', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateJobSpy = spyOn(estimatesFacade, 'createEstimateJob');
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_EstimateLevelWBS: true,
        });
        const trimbleConnectLicenseId = 'connectlicenseid1';
        stateServiceStub.trimbleConnectLicenseId$ = of(trimbleConnectLicenseId);
        const userId = 'userId1';
        stateServiceStub.userId$ = of(userId);
        const expectedCustomerForest = 'custForest11';
        stateServiceStub.customerForest$ = of(expectedCustomerForest);

        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
        component.isProjectSelectionEnabled = true;

        fixture.detectChanges();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
        const estName = 'est1';
        component.estimateForm.get('estimateName').setValue(estName);
        component.selectedTemplateEstimateInfo = testData.selectedEstimateForCopy;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.selectedProject = {
          isCreateNewProjectOption: true,
        };
        component.selectedProjectId = undefined;
        component.isNewEstimate = testData.isNewEstimate;

        component.onSubmit();

        expect(createEstimateJobSpy).toHaveBeenCalledWith(
          component.estimateViewModel,
          true,
          'userId1',
          <any>{
            projectId: undefined,
            projectName: estName,
            trimbleConnectLicenseId: trimbleConnectLicenseId,
          },
          testData.selectedEstimateForCopy?.id,
          expectedCustomerForest
        );
      });
    });

    [
      { selectedEstimate: undefined },
      { selectedEstimate: null },
      { selectedEstimate: <any>{ id: undefined } },
      { selectedEstimate: <any>{ id: null } },
    ].forEach((testData) => {
      it(`should not call the createEstimateJob function if selectedTemplateEstimateInfo is ${testData.selectedEstimate} and TruEst_DEV_EstimateLevelWBS is false`, () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateJobSpy = spyOn(estimatesFacade, 'createEstimateJob');
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.companySettings$ = of(<any>{
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          tenant: '121',
          selectedIndustries: [DiscriminatorIndustry.Electrical],
        });
        stateServiceStub.featureFlagData$ = of(<any>{
          TruEst_DEV_EstimateLevelWBS: false,
        });

        initComponent();
        spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);

        fixture.detectChanges();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.selectedTemplateEstimateInfo = testData.selectedEstimate;
        component.currentStatus = { type: 'draft', name: 'Draft' };

        component.onSubmit();

        expect(createEstimateJobSpy).not.toHaveBeenCalled();
      });
    });

    it('should call createEstimateJob with an undefined customerForest for a template estimate when TruEst_DEV_EstimateLevelWBS is false', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const createEstimateJobSpy = spyOn(estimatesFacade, 'createEstimateJob');
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        tenant: '121',
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      });
      stateServiceStub.featureFlagData$ = of(<any>{
        TruEst_DEV_EstimateLevelWBS: false,
      });
      const trimbleConnectLicenseId = 'connectlicenseid1';
      stateServiceStub.trimbleConnectLicenseId$ = of(trimbleConnectLicenseId);
      const userId = 'userId1';
      stateServiceStub.userId$ = of(userId);
      stateServiceStub.customerForest$ = of('custForest11');

      initComponent();
      spyOn(component, 'isEstimateDataFormInvalid').and.returnValue(false);
      component.isProjectSelectionEnabled = true;

      fixture.detectChanges();

      component.estimateViewModel = {} as HcuiEstimateViewModel;
      const estName = 'est1';
      component.estimateForm.get('estimateName').setValue(estName);
      const selectedEstimateForCopy = { id: 'id1', name: 'Estimate 1' } as any;
      component.selectedTemplateEstimateInfo = selectedEstimateForCopy;
      component.currentStatus = { type: 'draft', name: 'Draft' };
      component.selectedProject = {
        isCreateNewProjectOption: true,
      };
      component.selectedProjectId = undefined;
      component.isNewEstimate = true;

      component.onSubmit();

      expect(createEstimateJobSpy).toHaveBeenCalledWith(
        component.estimateViewModel,
        true,
        'userId1',
        <any>{
          projectId: undefined,
          projectName: estName,
          trimbleConnectLicenseId: trimbleConnectLicenseId,
        },
        selectedEstimateForCopy?.id,
        undefined
      );
    });
  });
});
