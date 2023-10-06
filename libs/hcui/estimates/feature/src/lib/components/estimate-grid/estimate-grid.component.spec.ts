import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationType, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { HcuiEstimateGridComponent } from './estimate-grid.component';

describe('HcuiEstimateGridComponent', () => {
  let estimates: HcuiEstimate[];
  beforeEach(() => {
    estimates = [
      {
        id: 'abc',
        name: 'ekp',
        isDeleted: false,
        estimateid: 'id1',
        projectId: '',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        firstDrawingRotation: 1,
        measurementSystem: null,
        laborUnits: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: true,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'Draft',
        contentLanguage: 'en',
        isModelBased: false,
        subJobs: [],
        version: 2,
      },
      {
        id: 'abcd',
        name: 'ekp1',
        isDeleted: false,
        estimateid: 'id1',
        projectId: '',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        firstDrawingRotation: 1,
        measurementSystem: null,
        laborUnits: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: true,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'Draft',
        contentLanguage: 'en',
        isModelBased: false,
        subJobs: [],
        version: 2,
      },
    ];

    const gridConfigFactoryStub = {
      options: <any>{
        editing: {
          mode: undefined,
        },
        scrolling: {
          showScrollbar: undefined,
        },
        paging: {
          pageSize: undefined,
        },
        onContentReady: undefined,
        columns: [
          {
            dataField: 'name',
          },
        ],
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
      },
    };

    const stateServiceStub = <any>{
      selectedProjectId$: of(''),
      applicationId$: of(ApplicationType.Mep),
      featureCreateJobs$: of(),
      resetUsedWorkBreakdowns: () => {},
      featureFlagData$: of({ TruEst_OpenFromProjectSight: true } as FeatureToggleData),
    };

    const estimatesFacadeStub: HcuiEstimatesFacade = <any>{
      allEstimates$: of(estimates),
      loaded$: of(),
      selectEstimate() {},
      deleteEstimate() {},
      loadAll() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [
        HcuiEstimateGridComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(ManageEstimateComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Create estimate', () => {
    it('should hide the create button when the projectId is noproject', () => {
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.hideCreateEstimateButton).toEqual(true);
    });

    it('should call createEstimate when create-estimate path invoked', () => {
      const activatedRouteSub = TestBed.inject(ActivatedRoute) as ActivatedRoute;
      let params = {};
      params['id'] = 'ABCDEF123456';
      params['name'] = 'test-name';
      params['number'] = 'POC-345';

      activatedRouteSub.queryParams = of(params);
      activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      stateService.featureFlagData$ = of({ TruEst_OpenFromProjectSight: true } as FeatureToggleData);

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      const allEstimatesSubject = new Subject<HcuiEstimate[]>();
      estimatesFacade.allEstimates$ = allEstimatesSubject.asObservable();

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'onCreateEstimate').and.callThrough();

      allEstimatesSubject.next(estimates as HcuiEstimate[]);

      expect(createSpy).toHaveBeenCalled();
      expect(component.autoCreateEstimateQueryParams.estimateId).toBe('ABCDEF123456');
      expect(component.autoCreateEstimateQueryParams.estimateName).toBe('test-name');
      expect(component.autoCreateEstimateQueryParams.estimateNumber).toBe('POC-345');
    });

    it('should not call createEstimate when create-estimate path invoked but feature flag is false', () => {
      const activatedRouteSub = TestBed.inject(ActivatedRoute) as ActivatedRoute;
      let params = {};
      params['id'] = 'ABCDEF123456';
      params['name'] = 'test-name';
      params['number'] = 'POC-345';

      activatedRouteSub.queryParams = of(params);
      activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      stateService.featureFlagData$ = of({
        TruEst_OpenFromProjectSight: false,
      } as FeatureToggleData);

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      const allEstimatesSubject = new Subject<HcuiEstimate[]>();
      estimatesFacade.allEstimates$ = allEstimatesSubject.asObservable();

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'onCreateEstimate').and.callThrough();

      allEstimatesSubject.next(estimates as HcuiEstimate[]);

      expect(createSpy).not.toHaveBeenCalled();
      expect(component.autoCreateEstimateQueryParams.estimateId).toBe('ABCDEF123456');
      expect(component.autoCreateEstimateQueryParams.estimateName).toBe('test-name');
      expect(component.autoCreateEstimateQueryParams.estimateNumber).toBe('POC-345');
    });

    it('should check isValidGuid', () => {
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      expect(component.isValidGuid('1')).toBe(false);
      expect(component.isValidGuid('ABCD12345678901234')).toBe(true);
      expect(component.isValidGuid('ABCD12345678901234*')).toBe(false);
      expect(component.isValidGuid('df137761-46f7-491a-bff5-ee762b129a95')).toBe(true);
      expect(component.isValidGuid('zf137761-46f7-491a-bff5-ee762b129a95')).toBe(false);
    });

    it('should set noValidGuidForQueryParamId on invalid estimate guid or missing guid', () => {
      const ffData = { LC_TrimbleConnectProjects: true, TruEst_OpenFromProjectSight: true } as FeatureToggleData;
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      let estimateId = 'ABCDEF$*123456';
      component.autoCreateEstimateMode = true;
      component.noValidGuidForQueryParamId = false;
      component.validateAutoCreateEstimate(ffData, estimateId, []);
      expect(component.autoCreateEstimateMode).toBe(false);
      expect(component.noValidGuidForQueryParamId).toBe(true);

      estimateId = undefined;
      component.autoCreateEstimateMode = true;
      component.noValidGuidForQueryParamId = false;
      component.validateAutoCreateEstimate(ffData, estimateId, []);
      expect(component.autoCreateEstimateMode).toBe(false);
      expect(component.noValidGuidForQueryParamId).toBe(true);
    });

    it('should clear autoCreateEstimateMode when estimate guid matches existing estimate', () => {
      const ffData = { LC_TrimbleConnectProjects: true, TruEst_OpenFromProjectSight: true } as FeatureToggleData;
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      let estimateId = 'ABCDEF123456';
      component.autoCreateEstimateMode = true;
      component.validateAutoCreateEstimate(ffData, estimateId, [{ id: estimateId }]);
      expect(component.autoCreateEstimateMode).toBe(false);
    });
  });

  describe('Edit estimate', () => {
    it('editEstimate should set isCreateEstimatePopUpVisible to true, isNewEstimate to false and bind estimateViewModel to selected grid row', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);

      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      component.isNewEstimate = true;
      let expectedViewModel = new HcuiEstimateViewModel(component.user);
      expectedViewModel = {
        ...expectedViewModel,
        id: 'abcd',
        name: 'ekp1',
        isDeleted: false,
        projectId: '',
        estimateid: 'id1',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        measurementSystem: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: false,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'Draft',
      };

      testFixture.detectChanges();

      component.onEditEstimate(expectedViewModel);

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.isNewEstimate).toBeFalsy();
      expect(component.estimateViewModel).toEqual(expectedViewModel);
    });
  });

  describe('Projects', () => {
    it('should get the projectId from stateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      estimatesFacade.allEstimates$ = of([<any>{ id: 'test', name: 'test' }]);
      stateService.selectedProjectId$ = of('test');

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe('test');
    });

    it('should filter allEstimates to ones without projectIds if projectId is set to noproject', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = null;
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('noproject');
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(1);
      expect(component.allEstimates[0].id).toBe('abcd');
    });

    it('should filter allEstimates if projectId is set and selectedProjectId matches', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(1);
      expect(component.allEstimates[0].id).toBe('abcd');
    });

    it(`should filter out V1 estimates from allEstimates if projectId is set`, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[0].version = 1;
      estimates[1].version = null;
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test0');
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(0);
    });

    it(`should filter out V1 estimates from allEstimates by non projectId `, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].version = 1;
      estimates[1].version = null;
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of(NO_PROJECT);
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(0);
    });

    it('should filter out allEstimates if projectId is set and selectedProjectId does not match', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test2');
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(0);
    });
  });

  describe('onCreateEstimate', () => {
    it('Should set the estimateViewmodel name number and id if the url contains valid estimate parameters', () => {
      const activatedRouteSub = TestBed.inject(ActivatedRoute) as ActivatedRoute;
      let params = {};
      params['id'] = 'ABCDEF123456';
      params['name'] = 'test-name';
      params['number'] = 'POC-345';

      activatedRouteSub.queryParams = of(params);
      activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      stateService.featureFlagData$ = of({
        TruEst_OpenFromProjectSight: false,
      } as FeatureToggleData);

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.onCreateEstimate();

      expect(component.estimateViewModel.id).toBe('ABCDEF123456');
      expect(component.estimateViewModel.name).toBe('test-name');
      expect(component.estimateViewModel.estimateid).toBe('POC-345');
    });

    it('Should not set the estimateViewmodel name number and id if the url does not contains valid estimate parameters', () => {
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.onCreateEstimate();

      expect(component.estimateViewModel.id).toBeFalsy();
      expect(component.estimateViewModel.name).toBeFalsy();
      expect(component.estimateViewModel.estimateid).toBeFalsy();
    });
  });

  describe('OnContentReady', () => {
    it('onCreateEstimate should set isCreateEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new HcuiEstimateViewModel(component.user);

      component.onCreateEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedUser);
    });

    it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onClosePopup();

      expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
    });

    it('onClosePopup should clear autoCreateEstimateMode', () => {
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.autoCreateEstimateMode = true;
      component.onClosePopup();

      expect(component.autoCreateEstimateMode).toBeFalsy();
    });
  });

  describe('onRowDblClick()', () => {
    it('should call resetUsedWorkBreakdowns()', () => {
      const expectedEstimateId = 'testId';

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimates$ = of([]);
      estimatesFacade.loaded$ = of(true);
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetUsedWorkBreakdowns').and.callFake(() => {});

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick({ id: expectedEstimateId } as HcuiEstimateViewModel);

      expect(stateService.resetUsedWorkBreakdowns).toHaveBeenCalled();
    });
  });

  describe('Copy estimate', () => {
    it('copySelectedRow should set isDuplicateEstimatePopUpVisible to true and bind estimateViewModel to selected grid row for MEP application', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimates$ = of(estimates as HcuiEstimate[]);
      estimatesFacade.loaded$ = of(true);

      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      let expectedViewModel = new HcuiEstimateViewModel(component.user);
      expectedViewModel = {
        ...expectedViewModel,
      };

      testFixture.detectChanges();

      component.onCopyEstimate(expectedViewModel);

      expect(component.isDuplicateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedViewModel);
    });
  });
});
