import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationType, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { EstimateGridComponent } from './estimate-grid.component';
import { ActivatedRoute, UrlSegment } from '@angular/router';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('EstimateGridComponent', () => {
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
      featureFlagData$: of({
        LC_DebugTools: true,
        TruEst_OpenFromProjectSight: true,
      }),
      hasProjectsFeatureOnLC$: of(false),
    };

    const estimatesFacadeStub: HcuiEstimatesFacade = <any>{
      get allEstimates$() {
        return of(estimates);
      },
      get loaded$() {
        return of();
      },
      selectEstimate() {},
      deleteEstimate() {},
      loadAll() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [
        EstimateGridComponent,
        MockComponent(MEPGridComponent),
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
    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    //component.appName = 'mep';
    expect(component).toBeTruthy();
  });

  it('should have the spinner disabled by default', () => {
    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    component.estimates = <any>[{}, {}, {}];
    component.hasEstimates = true;

    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

    expect(mepGrid.isLoadPanelDisabled).toEqual(true);
  });

  describe('Delete estimate', () => {
    it('should disable the delete button when no item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged(of([]));
      fixture.detectChanges();

      let expected: boolean;
      const deleteButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteEstimate');
      deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{});

      expect(expected).toBeTruthy();
    });

    it('should enable the delete button when an item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      fixture.detectChanges();

      let expected: boolean;
      const deleteButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteEstimate');
      deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should call estimatefacade.deleteEstimate if dialogResult is true', async () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.deleteSelectedEstimate(<any>{ id: 'test' });

      await fixture.whenStable();

      expect(deleteEstimateSpy).toHaveBeenCalledWith('test');
    });

    it('should not call estimatefacade.deleteEstimate and deselect all rows if dialogResult is false', async () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

      const dialogService: MepDialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const deselectAllSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      fixture.detectChanges();

      component.deleteSelectedEstimate(<any>{ id: 'test' });

      await fixture.whenStable();

      expect(deleteEstimateSpy).not.toHaveBeenCalledWith('test');
      expect(deselectAllSpy).not.toHaveBeenCalled();
    });

    [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
      it('should call deleteSelectedEstimate when delete button is clicked', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
        spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

        const dialogService: MepDialogService = TestBed.inject(MepDialogService);
        const deleteSpy = spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

        const fixture = TestBed.createComponent(EstimateGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              repaint: jasmine.createSpy('repaint'),
              refresh: jasmine.createSpy('refresh'),
              deselectAll: jasmine.createSpy('deselectAll'),
            },
          },
        };

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
          },
        };

        component.onSelectionChanged(selectedRows);
        fixture.detectChanges();

        const deleteButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteEstimate');
        deleteButton.itemClicked(undefined);
        fixture.detectChanges();

        expect(deleteSpy).toHaveBeenCalled();
      });
    });
  });

  describe('Create estimate', () => {
    it('should hide the create button when the projectId is noproject', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'createEstimate');

      let expected: boolean;
      createButton.hideItem$.subscribe((hidden) => (expected = hidden));

      component.hideCreateEstimateButton$.next(true);

      expect(expected).toEqual(true);
    });

    it('should show the create button when not showing estimates without projects', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'createEstimate');

      let expected: boolean;
      createButton.hideItem$.subscribe((hidden) => (expected = hidden));

      component.hideCreateEstimateButton$.next(false);

      expect(expected).toEqual(false);
    });

    it('should call createEstimate when create button is clicked', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'createEstimate');

      component.onSelectionChanged({});
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'createEstimate');
      createButton.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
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
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.featureFlagData$ = of({
        LC_TrimbleConnectProjects: true,
        TruEst_OpenFromProjectSight: true,
      } as FeatureToggleData);

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      const createSpy = spyOn(component, 'createEstimate').and.callThrough();

      fixture.detectChanges();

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
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.featureFlagData$ = of({
        LC_TrimbleConnectProjects: true,
        TruEst_OpenFromProjectSight: false,
      } as FeatureToggleData);

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      const createSpy = spyOn(component, 'createEstimate').and.callThrough();

      fixture.detectChanges();

      expect(createSpy).not.toHaveBeenCalled();
      expect(component.autoCreateEstimateQueryParams.estimateId).toBe('ABCDEF123456');
      expect(component.autoCreateEstimateQueryParams.estimateName).toBe('test-name');
      expect(component.autoCreateEstimateQueryParams.estimateNumber).toBe('POC-345');
    });

    it('should check isValidGuid', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      expect(component.isValidGuid('1')).toBe(false);
      expect(component.isValidGuid('ABCD12345678901234')).toBe(true);
      expect(component.isValidGuid('ABCD12345678901234*')).toBe(false);
      expect(component.isValidGuid('df137761-46f7-491a-bff5-ee762b129a95')).toBe(true);
      expect(component.isValidGuid('zf137761-46f7-491a-bff5-ee762b129a95')).toBe(false);
    });

    it('should set noValidGuidForQueryParamId on invalid estimate guid or missing guid', () => {
      const ffData = { LC_TrimbleConnectProjects: true, TruEst_OpenFromProjectSight: true } as FeatureToggleData;
      const fixture = TestBed.createComponent(EstimateGridComponent);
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
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      let estimateId = 'ABCDEF123456';
      component.autoCreateEstimateMode = true;
      component.validateAutoCreateEstimate(ffData, estimateId, [{ id: estimateId }]);
      expect(component.autoCreateEstimateMode).toBe(false);
    });
  });

  describe('Edit estimate', () => {
    [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
      it('should call editEstimate when edit button is clicked', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
        spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(EstimateGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const editSpy = spyOn(component, 'editEstimate');

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              repaint: jasmine.createSpy('repaint'),
              refresh: jasmine.createSpy('refresh'),
              deselectAll: jasmine.createSpy('deselectAll'),
            },
          },
        };

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
          },
        };

        component.onSelectionChanged(selectedRows);
        fixture.detectChanges();

        const editButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'editEstimate');
        editButton.itemClicked(undefined);
        fixture.detectChanges();

        expect(editSpy).toHaveBeenCalled();
      });
    });

    it('editEstimate should set isCreateEstimatePopUpVisible to true, isNewEstimate to false and bind estimateViewModel to selected grid row', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const testFixture = TestBed.createComponent(EstimateGridComponent);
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

      const selectedRows = <any>{ selectedRowsData: [expectedViewModel] };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: (key: string) => 1,
          getSelectedRowsData: () => [expectedViewModel],
        },
      };
      component.gridOptions.onSelectionChanged(selectedRows);

      component.editEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.isNewEstimate).toBeFalsy();
      expect(component.estimateViewModel).toEqual(expectedViewModel);
    });

    it('should show the edit button when the application id is Mep', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.applicationId = ApplicationType.Mep;
      const editButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'editEstimate');

      let expected: boolean;
      editButton.hideItem$.subscribe((hidden) => (expected = hidden));

      expect(expected).toEqual(false);
    });

    it('should disable the edit button when no item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged(of([]));
      fixture.detectChanges();

      let expected: boolean;
      const editButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'editEstimate');
      editButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{});

      expect(expected).toBeTruthy();
    });

    it('should enable the edit button when an item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      fixture.detectChanges();

      let expected: boolean;
      const editButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'editEstimate');
      editButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });
  });

  describe('Projects', () => {
    it('should get the projectId from stateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      stateService.selectedProjectId$ = of('test');

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe('test');
    });

    it('should filter allEstimates to ones without projectids and set hideCreateEstimateButton$ to true if projectId is set to noproject', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = null;
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('noproject');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      component.estimates.load().then((items) => {
        expect(items.length).toBe(1);
        expect(items[0].id).toBe('abcd');
      });

      expect(component.hideCreateEstimateButton$.value).toEqual(true);
      expect(component.hasEstimates).toBeTruthy();
    });

    it('should filter allEstimates and set hideCreateEstimateButton$ to false if projectId is set and selectedProjectId matches', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(false);
      expect(component.hasEstimates).toBeTruthy();
    });

    it(`should filter allEstimates if projectId is set on "${ApplicationType.LiveCount}" application and projects feature is available`, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test1');
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.hasProjectsFeatureOnLC$ = of(true);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeTruthy();
    });

    it(`should filter allEstimates by non projectId on "${ApplicationType.LiveCount}" application when projectId = ${NO_PROJECT} and projects feature is available`, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of(NO_PROJECT);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.hasProjectsFeatureOnLC$ = of(true);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });

    it(`should filter out V1 estimates from allEstimates if projectId is set on ${ApplicationType.Mep} application`, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[0].version = 1;
      estimates[1].version = null;
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test0');
      stateService.applicationId$ = of(ApplicationType.Mep);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });

    it(`should filter out V1 estimates from allEstimates by non projectId on ${ApplicationType.Mep} application`, () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].version = 1;
      estimates[1].version = null;
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of(NO_PROJECT);
      stateService.applicationId$ = of(ApplicationType.Mep);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });

    it('should set hideCreateEstimateButton$ to false if application type is liveCount and featureCreateJobs is true', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureCreateJobs$ = of(true);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      component.applicationId = ApplicationType.LiveCount;
      component.isCreateJobsFeatureEnabled = true;
      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(false);
    });

    it('should set hideCreateEstimateButton$ to true if featureCreateJobs is false', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureCreateJobs$ = of(false);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      component.isCreateJobsFeatureEnabled = false;
      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(true);
    });

    it('should filter out allEstimates if projectId is set and selectedProjectId does not match', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedProjectId$ = of('test2');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });
  });

  describe('createEstimate', () => {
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
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.featureFlagData$ = of({
        LC_TrimbleConnectProjects: true,
        TruEst_OpenFromProjectSight: false,
      } as FeatureToggleData);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.createEstimate();

      expect(component.estimateViewModel.id).toBe('ABCDEF123456');
      expect(component.estimateViewModel.name).toBe('test-name');
      expect(component.estimateViewModel.estimateid).toBe('POC-345');
    });

    it('Should not set the estimateViewmodel name number and id if the url does not contains valid estimate parameters', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.createEstimate();

      expect(component.estimateViewModel.id).toBeFalsy();
      expect(component.estimateViewModel.name).toBeFalsy();
      expect(component.estimateViewModel.estimateid).toBeFalsy();
    });
  });

  describe('OnContentReady', () => {
    it('createEstimate should set isCreateEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new HcuiEstimateViewModel(component.user);

      component.createEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedUser);
    });

    it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onClosePopup();

      expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
    });

    it('onClosePopup should clear autoCreateEstimateMode', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.autoCreateEstimateMode = true;
      component.onClosePopup();

      expect(component.autoCreateEstimateMode).toBeFalsy();
    });
  });

  describe('onActionItemClicked()', () => {
    it('should call createEstimate() if action is create', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'createEstimate');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });
  });

  describe('onRowDblClick()', () => {
    it('should call resetUsedWorkBreakdowns()', () => {
      const expectedEstimateid = 'testId';
      const fakeEvent = { data: { id: expectedEstimateid } };

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetUsedWorkBreakdowns').and.callFake(() => {});

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick(fakeEvent);

      expect(stateService.resetUsedWorkBreakdowns).toHaveBeenCalled();
    });
  });

  describe('onToolbarPreparing', () => {
    it('should call translate for create', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('mepEstimates.estimates.createEstimate');
    });

    it('should set hideItem$  true for livecount app if isCreateJobsFeatureEnabled is false ', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.isCreateJobsFeatureEnabled = false;
      component.hideCreateEstimateButton$.next(true);
      fixture.detectChanges();
      component.applicationId = ApplicationType.LiveCount;
      fixture.detectChanges();
      component.setToolbarItems();

      component.toolbarItems[0].hideItem$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should set hasEstimates to true if allEstimates has a length greater than 0', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeTruthy();
    });

    it('should not set hasEstimates to true if allEstimates does not have a length greater than 0', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });
  });

  describe('Copy estimate', () => {
    it('should disable the copy button when no item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged(of([]));
      fixture.detectChanges();

      let expected: boolean;
      const copyButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'copyEstimate');
      copyButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{});

      expect(expected).toBeTruthy();
    });

    it('should enable the copy button when an item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      fixture.detectChanges();

      let expected: boolean;
      const copyButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'copyEstimate');
      copyButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should hide the copy button when the application is not LiveCount', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ LC_DebugTools: true });
      stateService.applicationId$ = of(ApplicationType.Mep);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(component.hideCopyEstimateButton$.value).toEqual(true);
    });

    it('should hide the copy button when the application is LiveCount but no LC_DebugTools FF', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ LC_DebugTools: false });
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(component.hideCopyEstimateButton$.value).toEqual(true);
    });

    it('should display the copy button when TruEst_DEV_DuplicateEstimate is true and the application is not LiveCount', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ TruEst_DEV_DuplicateEstimate: true });
      stateService.applicationId$ = of(ApplicationType.Mep);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(component.hideCopyEstimateButton$.value).toEqual(false);
    });

    it('should provide a translated tooltip of copy button while items selected', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'copyEstimate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{}] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('mepEstimates.estimates.copyButtonTooltip');
    });

    it('should provide a translated tooltip of copy button while no items selected', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;
      fixture.detectChanges();

      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'copyEstimate');
      item.tooltipText$.subscribe();
      component.gridOptions.onSelectionChanged(<any>{ selectedRowKeys: [] });
      fixture.detectChanges();

      expect(translateSpy).toHaveBeenCalledWith('mepEstimates.estimates.disabledCopyButtonTooltip');
    });

    it('should emit copyEstimate when copy icon is clicked with the selected estimate', () => {
      const selectedRows = { selectedRowsData: [{ id: '123456' }] };
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      stateService.featureFlagData$ = of(<any>{
        LC_DebugTools: of(true),
      });

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const copySpy = spyOn(component.copyEstimate, 'emit');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            repaint: jasmine.createSpy('repaint'),
            refresh: jasmine.createSpy('refresh'),
            deselectAll: jasmine.createSpy('deselectAll'),
          },
        },
      };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: (key: string) => 1,
        },
      };

      component.onSelectionChanged(selectedRows);
      fixture.detectChanges();

      const copyButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'copyEstimate');
      copyButton.itemClicked(undefined);
      fixture.detectChanges();

      expect(copySpy).toHaveBeenCalledWith({ id: '123456' } as HcuiEstimateViewModel);
    });

    it('copySelectedRow should set isDuplicateEstimatePopUpVisible to true and bind estimateViewModel to selected grid row for MEP application', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates as HcuiEstimate[]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      let expectedViewModel = new HcuiEstimateViewModel(component.user);
      expectedViewModel = {
        ...expectedViewModel
      };
      component.applicationId = ApplicationType.Mep;

      testFixture.detectChanges();

      const selectedRows = <any>{ selectedRowsData: [expectedViewModel] };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: (key: string) => 1,
          getSelectedRowsData: () => [expectedViewModel],
        },
      };
      component.gridOptions.onSelectionChanged(selectedRows);

      component.copySelectedRow();

      expect(component.isDuplicateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedViewModel);
    });
  });
});
