import { getDebugNode, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Estimate, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SelectEstimateComponent } from '../select-estimate/select-estimate.component';
import { ManageEstimateComponent } from './manage-estimate.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import { Router } from '@angular/router';

validateDevExtremeLicense();

describe('ManageEstimateComponent', () => {
  let component: ManageEstimateComponent;
  let industriesApi: IndustriesApi;
  let fixture: ComponentFixture<ManageEstimateComponent>;
  let featureFlagsApiStub: any;

  beforeEach(async () => {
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

    industriesApi = {
      getIndustries: () => [
        { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
        { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
      ],
    };

    const applicationSettingsApiStub = {
      get applicationSettings$() {
        return of(<ApplicationSettings>{ region: 'US', tenant: '12345678' });
      },
      region: signal<Region>('US'),
    };

    const estimatesFacadeStub = {
      createEstimate() {},
      editEstimate() {},
      startCreateEstimate() {},
      isActionResultSuccessfull$: of(true),
      createEstimateInformation$: of({ success: true }),
      updateSelectedEstimate(estimate: Estimate) {},
    };

    const authenticateApiStub = {
      userId$: EMPTY,
    };

    const hcuiMcaaApiStub = {
      mcaaAuthDetails: signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      }),
    };

    const projectsApiStub = {
      get allProjects$() {
        return of(allUserProjects);
      },
      connectLicenseId$: EMPTY,
      setProjectWithoutAccess(projectId: string) {},
    };

    const hcuiWbsApiStub = {
      getRegionalWbsReferenceData: (region: Region) => of([] as WbsReferenceData[]),
    };

    featureFlagsApiStub = {
      isUkLicenseFlag$: EMPTY,
      getFlagStatus: jest.fn((flag: string) => signal(false)),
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
        NgSelectModule,
      ],
      providers: [
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: IndustriesApi, useFactory: () => industriesApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApiStub },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        { provide: HcuiMcaaApi, useFactory: () => hcuiMcaaApiStub },
        { provide: ProjectsApi, useFactory: () => projectsApiStub },
        { provide: HcuiWbsApi, useFactory: () => hcuiWbsApiStub },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    jest.spyOn(_localStorage, 'getItem');
    jest.spyOn(_localStorage, 'setItem');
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
    it(`should set availableIndustries`, () => {
      initComponent();
      expect(component.availableIndustries).toEqual([
        { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
        { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
      ]);
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true AND not found in local storage`, () => {
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
        component.availableIndustries = [
          { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });
      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: Industry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it(`should set currentIndustry to the previously used industry when selectIndustryEnabled is true`, () => {
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      const applicationSettingsApiStub = TestBed.inject(ApplicationSettingsApi);

      jest
        .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
        .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));

      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
      initComponent();

      jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
        component.availableIndustries = [
          { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
          { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      jest
        .spyOn(_localStorage, 'getItem')
        .mockReturnValue(JSON.stringify({ type: 'Mechanical', name: 'sharedIndustries.industry.mechanical' }));

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: Industry.Mechanical,
        name: 'sharedIndustries.industry.mechanical',
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is true BUT previously used industry isn't available`, () => {
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      const applicationSettingsApiStub = TestBed.inject(ApplicationSettingsApi);
      jest
        .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
        .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));

      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
        component.availableIndustries = [
          { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });

      const _localStorage = Object.getPrototypeOf(localStorage);
      jest
        .spyOn(_localStorage, 'getItem')
        .mockReturnValue(JSON.stringify({ type: 'Another', name: 'mepEstimates.industry.another' }));

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: Industry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it(`should set currentIndustry to the 1st value in availableIndustries when selectIndustryEnabled is false`, () => {
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      const applicationSettingsApiStub = TestBed.inject(ApplicationSettingsApi);
      jest
        .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
        .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));

      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
        component.availableIndustries = [
          { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
          { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
        ];
      });

      fixture.detectChanges();
      expect(component.currentIndustry).toEqual({
        type: Industry.Electrical,
        name: 'mepEstimates.industry.electrical',
      });
    });

    it('should set customerId', () => {
      const expectedCustomerId = '12345789';
      const applicationSettingsApiStub = TestBed.inject(ApplicationSettingsApi);
      jest
        .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
        .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: expectedCustomerId }));

      const fixture = TestBed.createComponent(ManageEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      expect(component.customerId).toEqual(expectedCustomerId);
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
    const regionData = signal<Region>('US');
    const referenceData: WbsReferenceData[] = [
      <any>{
        color: 'red',
        treeId: 'treeId',
        treeName: 'WorkBreakdown',
        industry: Industry.Electrical,
      },
    ];

    const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
    const hcuiWbsApiStub = TestBed.inject(HcuiWbsApi);

    jest.spyOn(applicationSettingsApiStub, 'region').mockReturnValue(regionData());
    jest.spyOn(hcuiWbsApiStub, 'getRegionalWbsReferenceData').mockReturnValue(of(referenceData));

    initComponent();
    fixture.detectChanges();

    expect(component.referenceWbsTreeListForRegion).toEqual(referenceData);
  });

  it('should set createNewProjectOption', () => {
    initComponent();

    expect((<any>component.createNewProjectOption).isCreateNewProjectOption).toBeTruthy();
  });

  describe('Labor Units', () => {
    it(`should show Labor Units control when UK license is true`, () => {
      const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.isUkLicenseFlag$ = of(true);

      initComponent();
      component.isPopUpVisible = true;
      component.estimateViewModel = {} as HcuiEstimateViewModel;
      jest.spyOn(component, 'setDefaultValues');
      jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).not.toBeNull();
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
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.isUkLicenseFlag$ = of(true);

      initComponent();
      component.isPopUpVisible = true;
      component.estimateViewModel = {} as HcuiEstimateViewModel;
      jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: HTMLElement = popupInstance.instance.content();
      const element = content.querySelector('#imperialUnit');
      expect(element).toBeNull();
    });

    it('should show Measurements Units for US license', () => {
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
      initComponent();
      component.estimateViewModel = {
        name: 'testEstimate',
        laborUnits: LaborUnits.TrimbleLabor,
      } as HcuiEstimateViewModel;
      component.isPopUpVisible = true;
      jest.spyOn(component, 'setDefaultValues');
      jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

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
        jest.spyOn(component.close, 'emit');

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

      it('should set isEnterPressed to false', () => {
        initComponent();

        component.isEnterPressed = true;
        component.closePopUp();

        expect(component.isEnterPressed).toBe(false);
      });
    });

    describe('setDefaultValues', () => {
      it('should set currentMeasuringUnit to metric for ukLicense', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        initComponent();
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it(`should set currentMeasuringUnit to imperial for US user`, () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(false);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
        initComponent();

        const expectedResult = 'UsScale';

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it(`should not preselect a measurement system for CA user`, () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(false);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'CA' }));
        initComponent();
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        const expectedResult = undefined;

        component.setDefaultValues();

        expect(component.currentMeasuringUnit).toEqual(expectedResult);
      });

      it('should set currentStatus to default values', () => {
        initComponent();
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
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
        const expectedResult = { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' };
        fixture.detectChanges();

        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.currentIndustry).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to Trimble labour for ukLicense', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
        initComponent();
        const expectedResult = LaborUnits.TrimbleLabor;
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [{ type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' }];
        });
        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to MCAA labour for MechanicalNA', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(false);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
        initComponent();
        const expectedResult = LaborUnits.MCAALabor;
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set currentLaborUnit to Trimble labour when not MechanicalNA', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(false);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
        initComponent();
        const expectedResult = LaborUnits.TrimbleLabor;
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('should set `measurementUnits` control value to null/undefined for Canadian user', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(false);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'CA' }));
        initComponent();
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.estimateForm.get('measurementUnits').value).toBeUndefined();
      });

      it('should set projectSelector to createNewProject when projectSelection is enabled', () => {
        initComponent();
        component.isProjectSelectionEnabled = true;
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
            { type: Industry.Mechanical, name: 'mepEstimates.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.selectedProject).toEqual(component.createNewProjectOption);
      });

      it('should set projectSelector to undefined when projectSelection is disabled', () => {
        initComponent();
        component.isProjectSelectionEnabled = false;
        jest.spyOn(component, 'setAvailableIndustries').mockImplementation(() => {
          component.availableIndustries = [
            { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
            { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
          ];
        });

        component.setDefaultValues();

        expect(component.estimateForm.get('projectSelector').value).toBeNull();
      });

      it('should set estimateSelector to last created estimate Id when exist on local storage lastCreatedEstimateId and is copyFromEstimate', () => {
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
        const projectsApiStub: ProjectsApi = TestBed.inject(ProjectsApi);
        const authenticateApiStub: AuthenticateApi = TestBed.inject(AuthenticateApi);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: '121' }));

        const trimbleConnectLicenseId = 'connectlicenseid1';
        projectsApiStub.connectLicenseId$ = of(trimbleConnectLicenseId);
        const userId = 'userId1';
        authenticateApiStub.userId$ = of(userId);
        initComponent();

        const _localStorage = Object.getPrototypeOf(localStorage);
        jest.spyOn(_localStorage, 'getItem').mockImplementation((key: string) => {
          switch (key) {
            case 'lastCreatedEstimateId-userId1':
              return 'selectedEstimateId';
            case 'lastIndustrySelected':
              return JSON.stringify({ type: 'Mechanical', name: 'mepEstimates.industry.mechanical' });
            default:
              return null;
          }
        });

        component.setDefaultValues();

        expect(component.selectedTemplateEstimateInfo).toEqual({ id: 'selectedEstimateId' } as HcuiEstimateViewModel);
      });
    });

    describe('onShowing', () => {
      it('should set selectedProjectId based on projectId when the project is found in the projects of the user', () => {
        initComponent();
        jest.spyOn(component, 'setDefaultValues').mockImplementation();
        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.projectId = 'testId';
        component.selectedProjectId = null;
        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };
        component.onShowing();

        expect(component.selectedProjectId).toEqual('testId');
        expect(component.allowedLaborUnits).toEqual([
          LaborUnits.TrimbleLabor,
          LaborUnits.Labor2,
          LaborUnits.Labor3,
          LaborUnits.NECANormal,
          LaborUnits.NECADifficult,
          LaborUnits.NECAVeryDifficult,
        ]);
      });

      it('should call setDefaultValues for isNewEstimate = true', () => {
        initComponent();
        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;

        const setDefaulValuesSpy = jest.spyOn(component, 'setDefaultValues').mockImplementation();
        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(setDefaulValuesSpy).toHaveBeenCalledTimes(1);
        expect(component.allowedLaborUnits).toEqual([
          LaborUnits.TrimbleLabor,
          LaborUnits.Labor2,
          LaborUnits.Labor3,
          LaborUnits.NECANormal,
          LaborUnits.NECADifficult,
          LaborUnits.NECAVeryDifficult,
        ]);
      });

      it('should fill in the create estimate dialog if isNewEstimate = true and estimateviewmodel contains values', () => {
        initComponent();
        jest.spyOn(component, 'setDefaultValues').mockImplementation();
        component.isNewEstimate = true;
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
        } as HcuiEstimateViewModel;
        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(component.estimateForm.controls['estimateName'].value).toEqual('testEstimate');
        expect(component.estimateForm.controls['estimateId'].value).toEqual('testId');
        expect(component.allowedLaborUnits).toEqual([
          LaborUnits.TrimbleLabor,
          LaborUnits.Labor2,
          LaborUnits.Labor3,
          LaborUnits.NECANormal,
          LaborUnits.NECADifficult,
          LaborUnits.NECAVeryDifficult,
        ]);
      });

      it('should call setAllowedLaborUnits for isNewEstimate = true', () => {
        initComponent();
        component.isPopUpVisible = true;
        component.isNewEstimate = true;
        component.estimateViewModel = {} as HcuiEstimateViewModel;
        jest.spyOn(component, 'setDefaultValues').mockReturnValue();
        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };

        component.onShowing();
        expect(component.allowedLaborUnits).toEqual([
          LaborUnits.TrimbleLabor,
          LaborUnits.Labor2,
          LaborUnits.Labor3,
          LaborUnits.NECANormal,
          LaborUnits.NECADifficult,
          LaborUnits.NECAVeryDifficult,
        ]);
      });

      it('should call mapViewModelToFormFields for isNewEstimate = false', () => {
        initComponent();
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        const mapViewModelToFormFieldsSpy = jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();
        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(component.allowedLaborUnits).toEqual([LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3]);
        expect(mapViewModelToFormFieldsSpy).toHaveBeenCalledTimes(1);
      });

      [
        {
          industry: { type: Industry.Mechanical, name: 'Mechanical' },
          laborsList: [LaborUnits.MCAALabor, LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3],
        },
        {
          industry: { type: Industry.Electrical, name: 'Electrical' },
          laborsList: [LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3],
        },
      ].forEach((testData) => {
        it(`should call set allowedLaborUnits for isNewEstimate = false, industry ${testData.industry.name}`, () => {
          const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);

          featureFlagsApiStub.isUkLicenseFlag$ = of(false);
          initComponent();

          component.estimateViewModel = {
            name: 'testEstimate',
            estimateid: 'testId',
            laborUnits: LaborUnits.TrimbleLabor,
          } as HcuiEstimateViewModel;
          component.isPopUpVisible = true;
          component.isNewEstimate = false;
          jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();
          component.currentIndustry = testData.industry;

          component.onShowing();

          expect(component.allowedLaborUnits).toEqual(testData.laborsList);
        });
      });

      it('should set allowedLaborUnits for uk licence', () => {
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApiStub.isUkLicenseFlag$ = of(true);

        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          laborUnits: LaborUnits.TrimbleLabor,
        } as HcuiEstimateViewModel;
        component.isPopUpVisible = true;
        component.isNewEstimate = false;

        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };

        component.onShowing();

        expect(component.allowedLaborUnits).toEqual([LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3]);
      });
    });

    describe('mapViewModelToFormFields', () => {
      it('should set form fields based on estimateViewModel fields', () => {
        const translateService = TestBed.inject(TranslocoService);
        jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.status':
              return { won: 'Won' } as any;
            case 'mepEstimates.selectProject':
              return 'Select project' as any;
            case 'mepEstimates.createNewProject':
              return 'Create project' as any;
            case 'mepEstimates.estimates.doNotCopy':
              return { doNotCopy: 'Do not copy from Estimate' } as any;
            default:
              return {} as any;
          }
        });

        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: Industry.Electrical,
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
          { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: Industry.Electrical,
          name: 'mepEstimates.industry.electrical',
        });

        expect(component.selectedProject.id).toEqual('2');
      });

      it('should set form fields based on estimateViewModel fields - no projectId set', () => {
        const translateService = TestBed.inject(TranslocoService);
        jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.status':
              return { won: 'Won' } as any;
            case 'mepEstimates.selectProject':
              return 'Select project' as any;
            case 'mepEstimates.createNewProject':
              return 'Create project' as any;
            case 'mepEstimates.estimates.doNotCopy':
              return { doNotCopy: 'Do not copy from Estimate' } as any;
            default:
              return {} as any;
          }
        });
        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: Industry.Electrical,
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
          { type: Industry.Electrical, name: 'mepEstimates.industry.electrical' },
        ]);
        expect(component.currentIndustry).toEqual({
          type: Industry.Electrical,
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
          industry: Industry.Electrical,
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
          industry: Industry.Electrical,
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
        jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.status':
              return { won: 'Won' } as any;
            case 'mepEstimates.selectProject':
              return 'Select project' as any;
            case 'mepEstimates.createNewProject':
              return 'Create project' as any;
            case 'mepEstimates.estimates.doNotCopy':
              return { doNotCopy: 'Do not copy from Estimate' } as any;
            default:
              return {} as any;
          }
        });

        const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.estimates.editEstimate':
            case 'mepEstimates.industry.mechanical':
            case 'mepEstimates.industry.electrical':
            case 'mepEstimates.cancel':
            case 'mepEstimates.estimates.save':
              return '';
            case 'mepEstimates.notInvitedToProject':
              return 'Project without access';
            default:
              return '';
          }
        });

        initComponent();
        const date = new Date();
        component.estimateViewModel = {
          name: 'testEstimate',
          estimateid: 'testId',
          status: 'Won',
          dueDate: date,
          laborUnits: LaborUnits.TrimbleLabor,
          measurementSystem: MeasurementSystem.MetricScale,
          industry: Industry.Electrical,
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
        jest.spyOn(component, 'setDefaultValues').mockReturnValue();
        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();
        fixture.detectChanges();

        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const content: any = popupInstance.instance.content();

        const element = content.querySelector('#estimateName');
        jest.spyOn(element, 'focus');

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
        jest.spyOn(component, 'setDefaultValues').mockReturnValue();
        jest.spyOn(component, 'mapViewModelToFormFields').mockReturnValue();

        fixture.detectChanges();
        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const contentContainer: any = popupInstance.instance.content().parentElement;

        expect(contentContainer.style.overflow).toEqual('visible');
      });
    });

    describe('onSubmit', () => {
      it('should navigate to EstimateLandingPageComponent if isEstimateLandingPageEnabled is true', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(true));
        initComponent();

        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

        component.isNewEstimate = true;
        component.onSubmit();

        expect(navigateSpy).toHaveBeenCalledWith(['estimate-landing-page'], { state: { waitForResolver: false } });
      });
      it('should not navigate to EstimateLandingPageComponent if isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        initComponent();

        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

        component.isNewEstimate = true;
        component.onSubmit();

        expect(navigateSpy).toHaveBeenCalledTimes(0);
      });

      it('should not close the dialog if the form is invalid and isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        initComponent();
        jest.spyOn(component, 'isEstimateDataFormInvalid').mockReturnValue(true);
        jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(true);
        jest.spyOn(component.close, 'emit');

        component.onSubmit();

        expect(component.close.emit).not.toHaveBeenCalledWith(false);
      });

      it('should call updateSelectedEstimate from EstimatesFacade if isEstimateLandingPageEnabled is false, the form is valid and is not a new estimate', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: '121' }));

        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const createEstimateSpy = jest.spyOn(estimatesFacade, 'createEstimate');
        const updateSelectedEstimateSpy = jest.spyOn(estimatesFacade, 'updateSelectedEstimate');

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
        jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);

        component.onSubmit();

        expect(createEstimateSpy).not.toHaveBeenCalled();
        expect(updateSelectedEstimateSpy).toHaveBeenCalledWith(component.estimateViewModel);
      });

      it('should not call mapFormFieldsToViewModel() when isEnterPressed is true and isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: '121' }));

        initComponent();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];

        jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
        jest.spyOn(component, 'mapFormFieldsToViewModel').mockImplementation();

        component.isNewEstimate = true;
        component.isEnterPressed = true;

        component.onSubmit();

        expect(component.mapFormFieldsToViewModel).toHaveBeenCalledTimes(0);
      });

      it('should call mapFormFieldsToViewModel() for isNewEstimate when isEnterPressed is false and isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: '121' }));

        initComponent();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];

        jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
        jest.spyOn(component, 'mapFormFieldsToViewModel').mockImplementation();
        jest.spyOn(component, 'setAppSettingsRequiredDataForNewEstimate').mockImplementation();

        component.isNewEstimate = true;
        component.isEnterPressed = false;

        component.onSubmit();

        expect(component.mapFormFieldsToViewModel).toHaveBeenCalled();
      });

      it('should store the selected industry in local storage if selectIndustryEnabled is true and isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        initComponent();
        jest.spyOn(component, 'isEstimateDataFormInvalid').mockReturnValue(false);
        jest.spyOn(component, 'mapFormFieldsToViewModel').mockImplementation();
        component.isNewEstimate = true;
        component.isOnSubmit = false;
        component.currentIndustry = { type: Industry.Electrical, name: 'Electrical' };
        fixture.detectChanges();

        component.onSubmit();

        expect(window.localStorage.setItem).toHaveBeenCalledWith(
          'lastIndustrySelected',
          JSON.stringify(component.currentIndustry)
        );
      });

      it('should show the component when isNewEstimate is true and isEstimateLandingPageEnabled is false', () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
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

      it(`should not show the component when isNewEstimate is false and isEstimateLandingPageEnabled is false`, () => {
        featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(false));
        initComponent();
        component.estimateViewModel = {
          name: 'testEstimate',
          laborUnits: LaborUnits.TrimbleLabor,
          industry: Industry.Electrical,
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
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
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
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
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
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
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
          const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

          jest
            .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
            .mockReturnValue(of(<ApplicationSettings>{ region: testData.region }));
          initComponent();

          component.estimateForm.get('estimateName').setValue('test_estimate_name');
          component.estimateViewModel = {} as HcuiEstimateViewModel;
          component.currentStatus = { type: 'draft', name: 'Draft' };

          component.mapFormFieldsToViewModel();

          expect(component.estimateViewModel.currency).toEqual(testData.currency);
        });

        it('should call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate', () => {
          const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);

          const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

          featureFlagsApiStub.isUkLicenseFlag$ = of(true);
          jest
            .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
            .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
          initComponent();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          jest.spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
          component.isNewEstimate = true;
          component.estimateViewModel = {} as HcuiEstimateViewModel;

          component.mapFormFieldsToViewModel();

          expect(component.setAppSettingsRequiredDataForNewEstimate).toHaveBeenCalled();
        });

        it('should not call setAppSettingsRequiredDataForNewEstimate() for isNewEstimate = false', () => {
          const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
          const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

          featureFlagsApiStub.isUkLicenseFlag$ = of(true);
          jest
            .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
            .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
          initComponent();

          component.statuses = [
            { type: 'draft', name: 'Draft' },
            { type: 'submited', name: 'Submited' },
          ];
          component.setDefaultValues();

          jest.spyOn(component, 'setAppSettingsRequiredDataForNewEstimate');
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

        const hcuiWbsApiStub = TestBed.inject(HcuiWbsApi);
        const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        featureFlagsApiStub.isUkLicenseFlag$ = of(true);
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
        hcuiWbsApiStub.estimateWbsReferenceTrees$ = of(referenceData);
        initComponent();
        component.estimateViewModel = {} as HcuiEstimateViewModel;

        component.setAppSettingsRequiredDataForNewEstimate();

        expect(component.estimateViewModel.industry).toEqual('Mechanical');
        expect(component.estimateViewModel.region).toEqual('US');
      });
    });

    it('should not set workBreakdownTreeList on the estimateViewModel', () => {
      initComponent();
      component.estimateViewModel = {} as HcuiEstimateViewModel;

      component.setAppSettingsRequiredDataForNewEstimate();

      expect(component.estimateViewModel.workBreakdownTreeList).toEqual(undefined);
    });

    describe('get() showErrorForWhitespaceInvalidEstimateName', () => {
      [{ estimateName: '' }, { estimateName: ' ' }, { estimateName: null }, { estimateName: undefined }].forEach(
        (testData) => {
          it('estimateName should show error when estimate name is empty, empty with space, null or undefined and create button/enter is pressed', () => {
            initComponent();
            component.isNewEstimate = true;
            fixture.detectChanges();

            component.estimateForm.controls.estimateName.setValue(testData.estimateName);
            component.isOnSubmit = true;

            expect(component.estimateForm.controls.estimateName.errors).toBeDefined();
            expect(component.estimateForm.controls.estimateName.errors.whitespace).toBeDefined();
            expect(component.showErrorForWhitespaceInvalidEstimateName).toBe(true);
          });
        }
      );

      [{ estimateName: '' }, { estimateName: ' ' }, { estimateName: null }, { estimateName: undefined }].forEach(
        (testData) => {
          it('estimateName should not show error when estimate name is empty, empty with space, null or undefined and create button/enter is not pressed', () => {
            initComponent();

            const estimateNameControl = component.estimateForm.get('estimateName');
            estimateNameControl.setValue(testData.estimateName);

            expect(estimateNameControl.errors).toBeDefined();
            expect(component.estimateForm.controls.estimateName.errors.whitespace).toBeDefined();
            expect(component.showErrorForWhitespaceInvalidEstimateName).toBeFalsy();
          });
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
      [{ measurementUnits: '' }, { measurementUnits: null }, { measurementUnits: undefined }].forEach((testData) => {
        it('measurementUnits should show required error message when measurement units field radio buttons are not selected during estimate creation', () => {
          const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
          const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

          featureFlagsApiStub.isUkLicenseFlag$ = of(false);
          jest
            .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
            .mockReturnValue(of(<ApplicationSettings>{ region: 'CA' }));
          initComponent();
          component.isNewEstimate = true;
          fixture.detectChanges();

          const measurementUnitsControl = component.estimateForm.get('measurementUnits');
          measurementUnitsControl.setValue(testData.measurementUnits);
          component.isOnSubmit = true;

          expect(measurementUnitsControl.errors).toBeDefined();
          expect(component.showErrorForInvalidMeasurementUnits).toBe(true);
        });
      });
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
      const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

      jest
        .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
        .mockReturnValue(of(<ApplicationSettings>{ region: 'US' }));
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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      fixture.detectChanges();

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when MCAA is valid and creating a new estimate', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      fixture.detectChanges();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when form is invalid and creating a new estimate', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);

      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());

      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      fixture.detectChanges();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(true);

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when form is valid and creating a new estimate', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return true when updating a estimate from TrimbleLabour to MCAALabour and MCAA is invalid', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(true);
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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
      component.projectId = null;
      component.isProjectRequired = true;
      component.selectedProject = { isCreateNewProjectOption: false };

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeTruthy();
    });

    it('should return false when selected project is invalid and isProjectRequired is false', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
      component.projectId = '1';
      component.isProjectRequired = false;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });

    it('should return false when selected project is valid, isProjectRequired is true and isCreateNewProjectOption is true', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      jest.spyOn(component.estimateForm, 'invalid', 'get').mockReturnValue(false);
      component.selectedProjectId = '1';
      component.isProjectRequired = true;
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.selectedProject = { isCreateNewProjectOption: true };

      const result = component.isEstimateDataFormInvalid();

      expect(result).toBeFalsy();
    });
  });

  describe('MCAA', () => {
    it('should set isValidMCAA to false if MCAA token is invalid', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();

      expect(component.isMCAAValid).toBeFalsy();
    });

    it('should set isValidMCAA to true if MCAA token is valid', () => {
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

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
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = true;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA error when not on submit', () => {
      const expectedResult = false;
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.MCAALabor;
      component.isOnSubmit = false;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should not show MCAA error when selected labour is not MCAALabour', () => {
      const expectedResult = false;
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);

      initComponent();
      component.isNewEstimate = true;
      component.currentLaborUnit = LaborUnits.TrimbleLabor;
      component.isOnSubmit = true;

      const result = component.showErrorForInvalidMCAAToken;

      expect(result).toEqual(expectedResult);
    });

    it('should show MCAA error when MCAA is invalid', () => {
      const expectedResult = true;
      const hcuiMcaaApiStub: HcuiMcaaApi = TestBed.inject(HcuiMcaaApi);
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const mcaaAuthDetailsSignal = signal<McaaAuthDetails>({
        mcaaToken: 'ABCDE',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: true,
      });

      jest.spyOn(hcuiMcaaApiStub, 'mcaaAuthDetails').mockReturnValue(mcaaAuthDetailsSignal());
      featureFlagsApiStub.isUkLicenseFlag$ = of(false);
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
      jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
        switch (key as string) {
          case 'mepEstimates.createNewProject':
            return { createProject: 'CreateProject' } as any;
          case 'mepEstimates.estimates.doNotCopy':
            return { doNotCopy: 'Do not copy from Estimate' } as any;
          default:
            return {} as any;
        }
      });

      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation((key: string) => {
        switch (key) {
          case 'mepEstimates.estimates.laborUnitNames.mcaaLabor':
            return expectedTranslation;
          default:
            return '';
        }
      });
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
      jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
        switch (key as string) {
          case 'mepEstimates.createNewProject':
            return { createProject: 'CreateProject' } as any;
          case 'mepEstimates.estimates.doNotCopy':
            return { doNotCopy: 'Do not copy from Estimate' } as any;
          default:
            return {} as any;
        }
      });

      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation((key: string) => {
        switch (key) {
          case 'mepEstimates.estimates.laborUnitNames.trimbleLabor':
            return expectedTranslation;
          default:
            return '';
        }
      });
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
        jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.createNewProject':
              return { createProject: 'CreateProject' } as any;
            case 'mepEstimates.estimates.doNotCopy':
              return { doNotCopy: 'Do not copy from Estimate' } as any;
            default:
              return {} as any;
          }
        });

        const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation((key: string) => {
          if (key === 'mepEstimates.estimates.laborUnitNames.' + luNECANameKeys[index]) {
            return expectedTranslation;
          }
          return '';
        });
        const fixture = TestBed.createComponent(ManageEstimateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslatedLabor(testLaborUnit);

        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(expectedTranslation);
      });
    });

    [
      {
        expectedTranslation: 'Trimble Labour/Labour 1',
        translateKey: 'trimbleLabor',
        laborUnit: LaborUnits.TrimbleLabor,
      },
      { expectedTranslation: 'Labour 2', translateKey: 'labor2', laborUnit: LaborUnits.Labor2 },
      { expectedTranslation: 'Labour 3', translateKey: 'labor3', laborUnit: LaborUnits.Labor3 },
    ].forEach((testData) => {
      it(`should translate ${testData.expectedTranslation}`, () => {
        const testLaborUnit = testData.laborUnit;
        const translateService = TestBed.inject(TranslocoService);
        jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          switch (key as string) {
            case 'mepEstimates.createNewProject':
              return { createProject: 'CreateProject' } as any;
            case 'mepEstimates.estimates.doNotCopy':
              return { doNotCopy: 'Do not copy from Estimate' } as any;
            default:
              return {} as any;
          }
        });

        const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation((key: string) => {
          if (key === `mepEstimates.estimates.laborUnitNames.${testData.translateKey}`) {
            return testData.expectedTranslation;
          }
          return '';
        });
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
      const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
      const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
      const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
      const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
            const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
          const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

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
        const estimateNameControlErrorsSpy = jest.spyOn(component.estimateForm.controls.estimateName, 'setErrors');

        component.onEstimateNameChanged();

        expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
      });
    });
  });

  describe('onIndustryChanged', () => {
    it(`should determine if the estimate is north America Mechanical, the current labor unit and call `, () => {
      initComponent();

      fixture.detectChanges();

      component.onIndustryChanged({ type: Industry.Electrical });

      expect(component.currentLaborUnit).toEqual(LaborUnits.MCAALabor);
      expect(component.allowedLaborUnits).toEqual([
        LaborUnits.MCAALabor,
        LaborUnits.TrimbleLabor,
        LaborUnits.Labor2,
        LaborUnits.Labor3,
        LaborUnits.NECANormal,
        LaborUnits.NECADifficult,
        LaborUnits.NECAVeryDifficult,
      ]);
    });

    it(`should default labor to the first value available if the new industry does not support the previously selected unit`, () => {
      const featureFlagsApiStub: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.isUkLicenseFlag$ = of(true);
      initComponent();

      component.currentLaborUnit = LaborUnits.MCAALabor;

      fixture.detectChanges();

      component.onIndustryChanged({ type: Industry.Electrical });

      expect(component.currentLaborUnit).toEqual(LaborUnits.TrimbleLabor);
    });
  });

  it('should set doNotCopyFromEstimateOption', () => {
    const translateService = TestBed.inject(TranslocoService);
    jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
      switch (key as string) {
        case 'mepEstimates.status':
          return { won: 'Won' } as any;
        case 'mepEstimates.selectProject':
          return 'Select project' as any;
        case 'mepEstimates.createNewProject':
          return 'Create project' as any;
        case 'mepEstimates.estimates.doNotCopy':
          return 'Do not copy from Estimate' as any;
        default:
          return {} as any;
      }
    });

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
      it('should call startCreateEstimate function when the estimate is in the same project ', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const startCreateEstimateSpy = jest.spyOn(estimatesFacade, 'startCreateEstimate');
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        const customerId = '12345678';
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<ApplicationSettings>{ region: 'US', tenant: customerId }));

        const transactionId = 'transactionId1';
        Guid.create = jest.fn().mockReturnValue(transactionId);

        const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
        const expectedCustomerForest = `MepWbsCustomerForest_${customerId}_${environmentType}`;

        initComponent();
        jest.spyOn(component, 'isEstimateDataFormInvalid').mockReturnValue(false);

        fixture.detectChanges();

        component.estimateViewModel = {} as HcuiEstimateViewModel;
        component.selectedTemplateEstimateInfo = testData.selectedEstimateForCopy;
        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.isNewEstimate = testData.isNewEstimate;

        component.onSubmit();

        expect(startCreateEstimateSpy).toHaveBeenCalledWith({
          transactionId: transactionId,
          estimateViewModel: component.estimateViewModel,
          generateNewProject: false,
          projectInfo: {
            projectId: undefined,
          },
          templateEstimateId: testData.selectedEstimateForCopy?.id,
          customerForest: expectedCustomerForest,
        });
      });
    });

    [
      { isNewEstimate: true, selectedEstimateForCopy: { id: 'id1', name: 'Estimate 1' } as HcuiEstimateViewModel },
      { isNewEstimate: true, selectedEstimateForCopy: null },
      { isNewEstimate: true, selectedEstimateForCopy: { id: null } as HcuiEstimateViewModel },
    ].forEach((testData) => {
      it('should call startCreateEstimate function when the estimate is in an existing project', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const startCreateEstimateSpy = jest.spyOn(estimatesFacade, 'startCreateEstimate');
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

        const customerId = '12345678';
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<any>{ region: 'US', tenant: customerId }));

        const transactionId = 'transactionId1';
        Guid.create = jest.fn().mockReturnValue(transactionId);

        const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
        const expectedCustomerForest = `MepWbsCustomerForest_${customerId}_${environmentType}`;

        initComponent();
        jest.spyOn(component, 'isEstimateDataFormInvalid').mockReturnValue(false);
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

        expect(startCreateEstimateSpy).toHaveBeenCalledWith({
          transactionId: transactionId,
          estimateViewModel: component.estimateViewModel,
          generateNewProject: false,
          projectInfo: {
            projectId: selectedProject.id,
          },
          templateEstimateId: testData.selectedEstimateForCopy?.id,
          customerForest: expectedCustomerForest,
        });
      });
    });

    [
      { isNewEstimate: true, selectedEstimateForCopy: { id: 'id1', name: 'Estimate 1' } as HcuiEstimateViewModel },
      { isNewEstimate: true, selectedEstimateForCopy: null },
      { isNewEstimate: true, selectedEstimateForCopy: { id: null } as HcuiEstimateViewModel },
    ].forEach((testData) => {
      it('should call startCreateEstimate function when the estimate is in a new project', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const startCreateEstimateSpy = jest.spyOn(estimatesFacade, 'startCreateEstimate');
        const applicationSettingsApiStub: ApplicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
        const projectsApiStub: ProjectsApi = TestBed.inject(ProjectsApi);
        const customerId = '12345678';
        jest
          .spyOn(applicationSettingsApiStub, 'applicationSettings$', 'get')
          .mockReturnValue(of(<any>{ region: 'US', tenant: customerId }));

        const trimbleConnectLicenseId = 'connectlicenseid1';
        projectsApiStub.connectLicenseId$ = of(trimbleConnectLicenseId);

        const transactionId = 'transactionId1';
        Guid.create = jest.fn().mockReturnValue(transactionId);

        const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
        const expectedCustomerForest = `MepWbsCustomerForest_${customerId}_${environmentType}`;

        initComponent();
        jest.spyOn(component, 'isEstimateDataFormInvalid').mockReturnValue(false);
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

        expect(startCreateEstimateSpy).toHaveBeenCalledWith({
          transactionId: transactionId,
          estimateViewModel: component.estimateViewModel,
          generateNewProject: true,
          projectInfo: {
            projectId: undefined,
            projectName: estName,
            trimbleConnectLicenseId: trimbleConnectLicenseId,
          },
          templateEstimateId: testData.selectedEstimateForCopy?.id,
          customerForest: expectedCustomerForest,
        });
      });
    });
  });
});
