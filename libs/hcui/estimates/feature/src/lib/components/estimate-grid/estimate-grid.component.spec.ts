import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateGridComponent, EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { CopyEstimateComponent } from '../copy-estimate/copy-estimate.component';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { HcuiEstimateGridComponent } from './estimate-grid.component';

describe('HcuiEstimateGridComponent', () => {
  let component: HcuiEstimateGridComponent;
  let fixture: ComponentFixture<HcuiEstimateGridComponent>;
  let estimates: EstimateInfo[];
  let estimatesFacade: HcuiEstimatesFacade;
  let router: Router;
  let isValidMCAATokenForSelectedEstimateSubject = new Subject<boolean>();
  let estimateLastOpenedService: EstimateLastOpenedService;

  beforeEach(() => {
    estimates = [
      {
        id: 'abc',
        name: 'ekp',
        estimateid: 'id1',
        projectId: '',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
      } as EstimateInfo,
      {
        id: 'abcd',
        name: 'ekp1',
        estimateid: 'id1',
        projectId: '',
        estimatorName: 'string',
        dueDate: null,
        createdDate: null,
      } as EstimateInfo,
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
        sorting: {
          mode: '',
        },
      },
    };

    const projectsApiStub = MockService(ProjectsApi);
    projectsApiStub.selectedProjectId$ = of('');

    estimateLastOpenedService = MockService(EstimateLastOpenedService);
    spyOnAllFunctions(estimateLastOpenedService);
    (estimateLastOpenedService.enrichEstimatesWithLastOpenedDates as jest.Mock).mockImplementation(
      (estimates) => estimates
    );

    estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.allEstimatesInfo$ = of(estimates);
    estimatesFacade.selectedEstimate$ = of(<Estimate>{});
    estimatesFacade.isInvalidMcaaToken = signal(false);
    estimatesFacade.isOnCopyEstimateWithTakeoff = signal(false);
    estimatesFacade.isOnManageEstimate$ = of(false);
    estimatesFacade.loaded$ = of(false);
    estimatesFacade.isValidMCAATokenSuccess$ = isValidMCAATokenForSelectedEstimateSubject;
    estimatesFacade.isSpinnerVisible = signal(false);
    router = MockService(Router);
    router.navigate = jest.fn();

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        MockDirective(SpinnerDirective),
      ],
      declarations: [
        HcuiEstimateGridComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(ManageEstimateComponent),
        MockComponent(MepToolbarComponent),
        MockComponent(SnackbarComponent),
        MockComponent(CopyEstimateComponent),
      ],
      providers: [
        { provide: EstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ProjectsApi, useFactory: () => projectsApiStub },
        { provide: EstimateLastOpenedService, useFactory: () => estimateLastOpenedService },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService),
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {},
            },
            queryParams: of({}),
            url: of([]),
          },
        },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(HcuiEstimateGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('isInvalidMcaaSnackbarVisible ', () => {
    it('should set isInvalidMcaaSnackbarVisible to true when estimatesFacade.isInvalidMcaaToken is true', () => {
      jest.useFakeTimers();
      jest.spyOn(estimatesFacade, 'isInvalidMcaaToken').mockImplementation(signal(true));
      initComponent();
      component.duplicateEstimate = { name: 'test-estimate', id: 'id' } as EstimateInfo;
      jest.advanceTimersByTime(1000);
      const result = component.isInvalidMcaaSnackbarVisible();
      expect(result).toEqual(true);

      expect(estimatesFacade.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalledWith(false, 'test-estimate');
      jest.clearAllTimers();
    });

    it('should set isInvalidMcaaSnackbarVisible to false when estimatesFacade.isInvalidMcaaToken is false', () => {
      jest.useFakeTimers();
      jest.spyOn(estimatesFacade, 'isInvalidMcaaToken').mockImplementation(signal(false));
      initComponent();

      jest.advanceTimersByTime(1000);
      const result = component.isInvalidMcaaSnackbarVisible();
      expect(result).toEqual(false);

      expect(estimatesFacade.setIsOnCopyEstimateWithTakeoff).not.toHaveBeenCalled();
      jest.clearAllTimers();
    });
  });

  describe('ngOnInit', () => {
    it('should call clearSelectedEstimate from EstimatesFacade', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      fixture.detectChanges();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledWith();
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledTimes(1);
    });

    it('should set sorting mode to multiple', () => {
      //Arrange & Act
      initComponent();

      // Assert
      expect(component.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should set isManageEstimatePopUpVisible on true, estimateViewModel from selectedEstimate when isOnManageEstimate is true and selectedEstimate has value', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.isOnManageEstimate$ = of(true);
      const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
      estimatesFacade.selectedEstimate$ = of(estimate);
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledWith();
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledTimes(1);
      expect(component.estimateViewModel.id).toEqual(estimate.id);
      expect(component.estimateViewModel.name).toEqual(estimate.name);
      expect(component.isManageEstimatePopUpVisible).toEqual(true);
    });

    it('should filter estimates based on the selected project', () => {
      let estimates: EstimateInfo[] = [
        {
          id: 'abc',
          name: 'ekp',
          estimateid: 'id1',
          projectId: '1',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
        {
          id: 'abcd',
          name: 'ekp1',
          estimateid: 'id1',
          projectId: '2',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
      ];

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      estimatesFacade.allEstimatesInfo$ = of(estimates);

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('2');

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allEstimates.length).toEqual(1);
    });

    it('should call enrichEstimatesWithLastOpenedDates when filtering estimates', () => {
      let estimates: EstimateInfo[] = [
        {
          id: 'abc',
          name: 'ekp',
          estimateid: 'id1',
          projectId: '1',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
        {
          id: 'abcd',
          name: 'ekp1',
          estimateid: 'id1',
          projectId: '2',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
      ];

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      estimatesFacade.allEstimatesInfo$ = of(estimates);

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('2');

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(estimateLastOpenedService.enrichEstimatesWithLastOpenedDates).toHaveBeenCalled();
      // It should be called with the filtered estimates (just one estimate)
      expect(
        (estimateLastOpenedService.enrichEstimatesWithLastOpenedDates as jest.Mock).mock.calls[0][0].length
      ).toEqual(1);
    });

    it('should not filter allEstimatesInfo based on the selected project if the bool notifying that allEstimatesInfo have been loaded is not true', () => {
      let estimates: EstimateInfo[] = [
        {
          id: 'abc',
          name: 'ekp',
          estimateid: 'id1',
          projectId: '1',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
        {
          id: 'abcd',
          name: 'ekp1',
          estimateid: 'id1',
          projectId: '2',
          estimatorName: 'string',
          dueDate: null,
          createdDate: null,
        } as EstimateInfo,
      ];

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(false);
      estimatesFacade.allEstimatesInfo$ = of(estimates);

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('2');

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allEstimates.length).toEqual(0);
    });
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

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('test1');

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      const allEstimatesSubject = new Subject<EstimateInfo[]>();
      estimatesFacade.allEstimatesInfo$ = allEstimatesSubject.asObservable();

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = jest.spyOn(component, 'onCreateEstimate');

      allEstimatesSubject.next(estimates as HcuiEstimate[]);

      expect(createSpy).toHaveBeenCalled();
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
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      let estimateId = 'ABCDEF$*123456';
      component.autoCreateEstimateMode = true;
      component.noValidGuidForQueryParamId = false;
      component.validateAutoCreateEstimate(estimateId, []);
      expect(component.autoCreateEstimateMode).toBe(false);
      expect(component.noValidGuidForQueryParamId).toBe(true);

      estimateId = undefined;
      component.autoCreateEstimateMode = true;
      component.noValidGuidForQueryParamId = false;
      component.validateAutoCreateEstimate(estimateId, []);
      expect(component.autoCreateEstimateMode).toBe(false);
      expect(component.noValidGuidForQueryParamId).toBe(true);
    });

    it('should clear autoCreateEstimateMode when estimate guid matches existing estimate', () => {
      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;

      let estimateId = 'ABCDEF123456';
      component.autoCreateEstimateMode = true;
      component.validateAutoCreateEstimate(estimateId, [{ id: estimateId }]);
      expect(component.autoCreateEstimateMode).toBe(false);
    });
  });

  describe('Edit estimate', () => {
    it('editEstimate should call loadAndSelectEstimate and setIsOnManageEstimate with true from estimatesFacade', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimatesInfo$ = of(estimates as EstimateInfo[]);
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
        industry: Industry.Mechanical,
        status: 'Draft',
      };

      testFixture.detectChanges();

      component.onEditEstimate(expectedViewModel);
      expect(estimatesFacade.loadAndSelectEstimate).toHaveBeenCalledWith(expectedViewModel.id);
      expect(estimatesFacade.loadAndSelectEstimate).toHaveBeenCalledTimes(1);
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledWith(true);
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledTimes(1);
    });
  });

  describe('Projects', () => {
    it('should get the projectId from stateService', () => {
      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.loaded$ = of(true);
      estimatesFacade.allEstimatesInfo$ = of([<EstimateInfo>{ id: 'test', name: 'test' }]);
      stateService.selectedProjectId$ = of('test');

      const fixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe('test');
    });

    it('should set hideCreateEstimateButton to true if projectId is set to noproject', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimatesInfo$ = of([<EstimateInfo>{ id: 'test', name: 'test', projectId: 'noproject' }]);
      estimatesFacade.loaded$ = of(true);

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('noproject');

      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(1);
      expect(component.allEstimates[0].id).toBe('test');
      expect(component.hideCreateEstimateButton).toBeTruthy();
    });

    it('should set hideCreateEstimateButton to false if projectId is set', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimatesInfo$ = of([<EstimateInfo>{ id: 'test', name: 'test', projectId: 'testId' }]);
      estimatesFacade.loaded$ = of(true);

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('testId');

      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.allEstimates.length).toBe(1);
      expect(component.allEstimates[0].id).toBe('test');
      expect(component.hideCreateEstimateButton).toBeFalsy();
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

      const stateService: ProjectsApi = TestBed.inject(ProjectsApi);
      stateService.selectedProjectId$ = of('test1');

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
    it('onCreateEstimate should set isManageEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new HcuiEstimateViewModel(component.user);

      component.onCreateEstimate();

      expect(component.isManageEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedUser);
    });

    it('onClosePopup should set isManageEstimatePopUpVisible to false', () => {
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onClosePopup();

      expect(component.isManageEstimatePopUpVisible).toBeFalsy();
    });

    it('onClosePopup should clear autoCreateEstimateMode and call clearSelectedEstimate, setIsOnManageEstimate with false from EstimateFacade', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;
      component.autoCreateEstimateMode = true;
      component.onClosePopup();

      expect(component.autoCreateEstimateMode).toBeFalsy();
      expect(component.isNewEstimate).toBeFalsy();
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledTimes(1);
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledWith();
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledTimes(1);
    });
  });

  describe('onRowDblClick', () => {
    it('it should trigger a loadAndSelectEstimate action and update last opened date', () => {
      const expectedEstimate = {
        id: '123587',
      } as HcuiEstimateViewModel;
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const testFixture = TestBed.createComponent(HcuiEstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onRowDblClick(expectedEstimate);

      expect(estimatesFacade.loadAndSelectEstimate).toHaveBeenCalledWith(expectedEstimate.id);
      expect(estimatesFacade.loadAndSelectEstimate).toHaveBeenCalledTimes(1);
      expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith(expectedEstimate.id);
      expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledTimes(1);
    });
  });

  describe('onCopyEstimateWithTakeoff', () => {
    it('should set the estimate to duplicateEstimate and call loadAndSelectEstimate and validateMCAAToken for the copy estimate component', () => {
      initComponent();
      const estimate = {
        id: 'estimateId',
        name: 'copy estimate',
        industry: 'Electrical',
        region: 'US',
        projectId: 'projectId',
        projectName: 'projectName',
      } as Estimate;

      component.onCopyEstimateWithTakeoff(estimate);
      expect(component.duplicateEstimate).toEqual(estimate);
      expect(component.isCopyEstimatePopUpVisible).toEqual(false);
      expect(estimatesFacade.loadAndSelectEstimate).toHaveBeenCalledWith(estimate.id);
      expect(estimatesFacade.validateMCAAToken).toHaveBeenCalled();
    });
  });

  describe('isBusy', () => {
    [
      { isSpinnerVisible: false, expected: false },
      { isSpinnerVisible: true, expected: true },
    ].forEach((testCase) => {
      it(`should set isBusy to ${testCase.expected} when
        isSpinnerVisible is on ${testCase.isSpinnerVisible}`, () => {
        estimatesFacade.isSpinnerVisible = signal(testCase.isSpinnerVisible);
        initComponent();

        expect(component.isBusy()).toBe(testCase.expected);
      });
    });
  });

  describe('onSnackbarAddMcaaTokenClicked', () => {
    it('should call setIsInvalidMcaaToken, setIsOnCopyEstimateWithTakeoff and clearSelectedEstimate from estimatesFacade with false value and call router.navigate', () => {
      initComponent();
      component.duplicateEstimate = { name: 'test-estimate', id: 'id' } as EstimateInfo;
      component.onSnackbarAddMcaaTokenClicked();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalledWith(false, 'test-estimate');
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/mcaaauthentication']);
    });
  });

  describe('onInvalidMcaaSnackbarCloseClicked', () => {
    it('should call setIsInvalidMcaaToken, setIsOnCopyEstimateWithTakeoff and clearSelectedEstimate from estimatesFacade with false value', () => {
      initComponent();
      component.duplicateEstimate = { name: 'test-estimate', id: 'id' } as EstimateInfo;
      component.onInvalidMcaaSnackbarCloseClicked();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalledWith(false, 'test-estimate');
      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call setIsInvalidMcaaToken with false value', () => {
      initComponent();

      component.ngOnDestroy();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
    });
  });
  describe('onCloseCopyEstimatePopup', () => {
    it('should set isCopyEstimatePopUpVisible to false', () => {
      initComponent();
      component.isCopyEstimatePopUpVisible = true;

      component.onCloseCopyEstimatePopup();
      expect(component.isCopyEstimatePopUpVisible).toBeFalsy();
    });

    it('should call clearSelectedEstimate, setIsOnCopyEstimateWithTakeoff and setIsInvalidMcaaToken  from estimatesFacade', () => {
      initComponent();
      component.isCopyEstimatePopUpVisible = true;

      component.onCloseCopyEstimatePopup();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
      expect(estimatesFacade.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalled();
      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalled();
    });
  });

  it('should set isCopyEstimatePopUpVisible on true when estimatesFacade.isValidMCAATokenForSelectedEstimate is triggered', () => {
    initComponent();

    component.duplicateEstimate = { name: 'test-estimate', id: 'id' } as EstimateInfo;
    isValidMCAATokenForSelectedEstimateSubject.next(true);

    expect(component.isCopyEstimatePopUpVisible).toEqual(true);
  });
});
