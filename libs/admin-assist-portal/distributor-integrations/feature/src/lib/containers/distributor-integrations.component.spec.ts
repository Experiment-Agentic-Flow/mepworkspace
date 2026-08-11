import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DistributorIntegrationsComponent } from './distributor-integrations.component';
import { StateService } from '../application-services/state.service';
import { Subject } from 'rxjs';
import {
  DistributorOnboardingFacade,
  Integration,
  IntegrationStatusEnum,
  Transition,
  TransitionStatusEnum,
  TransitionStepStatusEnum,
  Comment,
  IntegrationDetails,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Report } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { IntegrationTypeEnum, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { OperationEnum } from '../assets/enums/operation.enum';
import { TranslocoService } from '@jsverse/transloco';
import { StepperItemStatus } from '@hcworkspace/admin-assist-portal/shared/model';
import { CustomTimeFormatPipe, SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { WorkflowPipe } from '../assets/pipes/workflow.pipe';

describe('DistributorIntegrationsComponent', () => {
  let component: DistributorIntegrationsComponent;
  let fixture: ComponentFixture<DistributorIntegrationsComponent>;
  let stateServiceMock: Partial<StateService>;
  let translocoServiceStub: Partial<TranslocoService>;
  let sharedApiServiceStub: Partial<SharedApiService>;
  let distributorOnboardingFacadeMock: Partial<DistributorOnboardingFacade>;
  let failureSubject = new Subject<void>();
  let succeedSubject = new Subject<any>();
  let integrationsSubject = new Subject<Array<Integration>>();
  let integrationDetailsSubject = new Subject<IntegrationDetails>();
  let integrationsReportSubject = new Subject<any>();
  let customTimeFormatPipeStub: Partial<CustomTimeFormatPipe>;

  beforeEach(() => {
    Object.defineProperty(window.URL, 'createObjectURL', {
      writable: true,
      value: jest.fn(() => 'mock-url'),
    });

    Object.defineProperty(window.URL, 'revokeObjectURL', {
      writable: true,
      value: jest.fn(),
    });

    sharedApiServiceStub = {
      showModal: jest.fn(),
      onSubmit$: new Subject<void>().asObservable(),
      onCancel$: new Subject<void>().asObservable(),
    } as Partial<SharedApiService>;

    stateServiceMock = {
      showSpinner: jest.fn(),
      hideSpinner: jest.fn(),
      showToastMessage: jest.fn(),
    } as Partial<StateService>;

    translocoServiceStub = {
      translate: jest.fn(),
    } as Partial<TranslocoService>;

    integrationsSubject = new Subject<Array<Integration>>();
    failureSubject = new Subject<void>();
    succeedSubject = new Subject<any>();
    integrationDetailsSubject = new Subject<IntegrationDetails>();
    integrationsReportSubject = new Subject<any>();

    distributorOnboardingFacadeMock = {
      getIntegrations: jest.fn(),
      getIntegrationDetails: jest.fn(),
      generateIntegrationsReport: jest.fn(),
      updateComment: jest.fn(),
      createTransition: jest.fn(),
      updateTransition: jest.fn(),
      createTransitionStep: jest.fn(),
      clearCache: jest.fn(),
      integrations$: integrationsSubject.asObservable(),
      isModifyCommentSuccess$: succeedSubject.asObservable(),
      isModifyCommentFailure$: failureSubject.asObservable(),
      integrationDetails$: integrationDetailsSubject.asObservable(),
      integrationsReport$: integrationsReportSubject.asObservable(),
      isLoadIntegrationsFailure$: failureSubject.asObservable(),
      isLoadIntegrationDetailsFailure$: failureSubject.asObservable(),
      isGenerateIntegrationsReportFailure$: failureSubject.asObservable(),
      isAddTransitionSuccess$: succeedSubject.asObservable(),
      isAddTransitionFailure$: failureSubject.asObservable(),
      isModifyTransitionSuccess$: succeedSubject.asObservable(),
      isModifyTransitionFailure$: failureSubject.asObservable(),
      isAddTransitionStepSuccess$: succeedSubject.asObservable(),
    } as Partial<DistributorOnboardingFacade>;

    customTimeFormatPipeStub = {
      transform: jest.fn().mockReturnValue('mocked-time'),
    } as Partial<CustomTimeFormatPipe>;

    TestBed.configureTestingModule({
      declarations: [DistributorIntegrationsComponent],
      imports: [],
      providers: [
        { provide: StateService, useValue: stateServiceMock },
        { provide: DistributorOnboardingFacade, useValue: distributorOnboardingFacadeMock },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: SharedApiService, useValue: sharedApiServiceStub },
        { provide: CustomTimeFormatPipe, useValue: customTimeFormatPipeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorIntegrationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should clear cache when the component is initialized', () => {
    let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
    let clearCacheSpy = jest.spyOn(distributorOnboardingFacade, 'clearCache');

    component.ngOnInit();

    expect(clearCacheSpy).toHaveBeenCalled();
  });

  it('should show spinner on init and load integrations', () => {
    let stateService = TestBed.inject(StateService);
    let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

    let showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
    let getIntegrationsSpy = jest.spyOn(distributorOnboardingFacade, 'getIntegrations');

    component.ngOnInit();

    expect(component.isLoading).toBe(true);
    expect(showSpinnerSpy).toHaveBeenCalled();
    expect(getIntegrationsSpy).toHaveBeenCalled();
  });

  describe('onSelectionChange', () => {
    it('should populate selectedStatus with the right value provided by the event', () => {
      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
      const event = { detail: { selectedButtons: [{ textContent: 'inactive' }] } };

      component.onSelectionChange(event);

      expect(component.selectedStatus).toBe('inactive');
      expect(filterIntegrationsSpy).toHaveBeenCalled();
    });
  });

  describe('onSearchChange', () => {
    it('should populate searchTerm with the right value provided by the event', () => {
      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
      const event = { target: { value: 'test search' } };

      component.onSearchChange(event);

      expect(component.searchTerm).toBe('test search');
      expect(filterIntegrationsSpy).toHaveBeenCalled();
    });

    [undefined, '', null].forEach((value) => {
      it(`should set searchTerm to empty string if the event value is ${value}`, () => {
        let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
        const event = { target: { value: value } };

        component.onSearchChange(event);

        expect(component.searchTerm).toBe('');
        expect(filterIntegrationsSpy).toHaveBeenCalled();
      });
    });
  });

  describe('onFilterClick', () => {
    it('should set showFilterMenu to true if it was false', () => {
      component.showFilterMenu = false;

      component.onFilterClick();

      expect(component.showFilterMenu).toBe(true);
    });

    it('should set showFilterMenu to false if it was true', () => {
      component.showFilterMenu = true;

      component.onFilterClick();

      expect(component.showFilterMenu).toBe(false);
    });
  });

  describe('onItemSelect', () => {
    it('should add the filter to appliedFilters if selected is true', () => {
      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
      const event = { detail: { selected: true, value: 'filter1' } };

      component.onItemSelect(event);

      expect(filterIntegrationsSpy).toHaveBeenCalled();
      expect(component.appliedFilters).toContain('filter1');
    });

    it('should remove the filter from appliedFilters if selected is false', () => {
      component.appliedFilters = ['filter1'];

      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
      const event = { detail: { selected: false, value: 'filter1' } };

      component.onItemSelect(event);

      expect(filterIntegrationsSpy).toHaveBeenCalled();
      expect(component.appliedFilters).not.toContain('filter1');
    });
  });

  describe('onRemoveFilterClick', () => {
    it('should remove the filter from appliedFilters', () => {
      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');

      component.appliedFilters = ['filter1'];

      component.onRemoveFilterClick('filter1');

      expect(filterIntegrationsSpy).toHaveBeenCalled();
      expect(component.appliedFilters).not.toContain('filter1');
    });
  });

  describe('onClearAllFiltersClick', () => {
    it('should clear all filters from appliedFilters', () => {
      let filterIntegrationsSpy = jest.spyOn(component as any, 'filterIntegrations');
      component.appliedFilters = ['filter1', 'filter2'];

      component.onClearAllFiltersClick();
      expect(filterIntegrationsSpy).toHaveBeenCalled();
      expect(component.appliedFilters.length).toBe(0);
    });
  });

  describe('onExportClick', () => {
    it('should call showSpinner and generateIntegrationsReport with the right request', () => {
      let stateService = TestBed.inject(StateService);
      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      let showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      let generateReportSpy = jest.spyOn(distributorOnboardingFacade, 'generateIntegrationsReport');

      component.integrations = [{ integrationId: '1' } as Integration, { integrationId: '2' } as Integration];

      component.onExportClick();

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(generateReportSpy).toHaveBeenCalledWith({ integrationIds: ['1', '2'] });
    });

    it('should generate report and export to excel successfully', fakeAsync(() => {
      let stateService = TestBed.inject(StateService);
      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      const report = [{ distributorName: 'Distributor 1' }] as Report[];

      component.integrations = [{ integrationId: 1 }, { integrationId: 2 }] as any;

      let exportToExcelSpy = jest.spyOn(component as any, 'exportToExcel');
      let showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      let hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      let showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');
      let generateReportSpy = jest.spyOn(distributorOnboardingFacade, 'generateIntegrationsReport');

      component.onExportClick();

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(generateReportSpy).toHaveBeenCalledWith({ integrationIds: [1, 2] });

      integrationsReportSubject.next(report);
      tick(100);

      expect(exportToExcelSpy).toHaveBeenCalledWith(report);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(showToastMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Report generated successfully.',
          type: 'success',
        })
      );
    }));

    it('should show error toast when report generation fails', () => {
      let stateService = TestBed.inject(StateService);
      let hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      let showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      component.onExportClick();

      failureSubject.next();

      expect(hideSpinnerSpy).toHaveBeenCalled();

      expect(showToastMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to generate report.',
          type: 'error',
        })
      );
    });
  });

  describe('saveFile', () => {
    it('should create a download link, click it, and revoke the URL', async () => {
      const mockBuffer = new ArrayBuffer(8);
      const mockWorkbook = {
        xlsx: {
          writeBuffer: jest.fn().mockResolvedValue(mockBuffer),
        },
      };

      const mockAnchor = { href: '', download: '', click: jest.fn() };
      const createElementSpy = jest.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any);

      await (component as any).saveFile(mockWorkbook);

      expect(window.URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
      expect(mockAnchor.click).toHaveBeenCalled();
      expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('mock-url');

      createElementSpy.mockRestore();
    });
  });

  describe('filterIntegrations', () => {
    let service: DistributorIntegrationsComponent;

    const mockData = [
      {
        distributorName: 'Alpha',
        tsDistributorId: 1,
        status: IntegrationStatusEnum.Completed,
        type: 'TYPE_A',
        currentTransitionStatus: 'STAGE_1',
      },
      {
        distributorName: 'Beta',
        tsDistributorId: 2,
        status: IntegrationStatusEnum.Started,
        type: 'TYPE_B',
        currentTransitionStatus: 'STAGE_2',
      },
    ];

    beforeEach(() => {
      service = new DistributorIntegrationsComponent(
        TestBed.inject(StateService),
        TestBed.inject(SharedApiService),
        TestBed.inject(TranslocoService),
        TestBed.inject(DistributorOnboardingFacade)
      );

      service.allIntegrations = [...mockData] as any;
      service.integrationTypes = ['TYPE_A', 'TYPE_B'];
      service.progressStages = ['STAGE_1', 'STAGE_2'];

      service.appliedFilters = [];
      service.searchTerm = '';
    });

    it('should return only active integrations when selectedStatus is active', () => {
      service.selectedStatus = 'active';

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
      expect(service.integrations[0].status).not.toBe(IntegrationStatusEnum.Completed);
    });

    it('should return only inactive (completed) integrations', () => {
      service.selectedStatus = 'inactive';

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
      expect(service.integrations[0].status).toBe(IntegrationStatusEnum.Completed);
    });

    it('should return all integrations when selectedStatus is unknown', () => {
      service.selectedStatus = 'something-else';

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(2);
    });

    it('should filter by searchTerm (id)', () => {
      service.selectedStatus = 'active';
      service.searchTerm = '2';

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
      expect(service.integrations[0].tsDistributorId).toBe(2);
    });

    it('should apply type filters', () => {
      service.selectedStatus = 'active';
      service.appliedFilters = ['TYPE_A'];

      service['filterIntegrations']();

      expect(service.integrations.every((i) => i.type === 'TYPE_A')).toBe(true);
    });

    it('should apply status filters', () => {
      service.selectedStatus = 'active';
      service.appliedFilters = [IntegrationStatusEnum.Started];

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
      expect(service.integrations[0].status).toBe(IntegrationStatusEnum.Started);
    });

    it('should return empty array when nothing matches', () => {
      service.selectedStatus = 'active';
      service.searchTerm = 'zzz';
      service.appliedFilters = ['NON_EXISTENT'];

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(0);
    });

    it('should filter by statusFilters when appliedFilters contains status', () => {
      service.selectedStatus = 'active';

      service.allIntegrations = [
        {
          distributorName: 'A',
          tsDistributorId: 1,
          status: IntegrationStatusEnum.OnHold,
          type: 'TYPE_A',
          currentTransitionStatus: 'STAGE_1',
        },
        {
          distributorName: 'B',
          tsDistributorId: 2,
          status: 'OTHER_STATUS',
          type: 'TYPE_A',
          currentTransitionStatus: 'STAGE_1',
        },
      ] as any;

      service.integrationTypes = ['TYPE_A'];
      service.progressStages = ['STAGE_1'];
      service.appliedFilters = [IntegrationStatusEnum.OnHold];

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
    });

    it('should filter by stageFilters when appliedFilters contains stage', () => {
      service.selectedStatus = 'active';

      service.allIntegrations = [
        {
          distributorName: 'A',
          tsDistributorId: 1,
          status: 'ACTIVE_STATUS',
          type: 'TYPE_A',
          currentTransitionStatus: 'STAGE_MATCH',
        },
        {
          distributorName: 'B',
          tsDistributorId: 2,
          status: 'ACTIVE_STATUS',
          type: 'TYPE_A',
          currentTransitionStatus: 'STAGE_OTHER',
        },
      ] as any;

      service.integrationTypes = ['TYPE_A'];
      service.progressStages = ['STAGE_MATCH'];
      service.appliedFilters = ['STAGE_MATCH'];

      service['filterIntegrations']();

      expect(service.integrations.length).toBe(1);
      expect(service.integrations[0].currentTransitionStatus).toBe('STAGE_MATCH');
    });
  });

  describe('loadIntegrations', () => {
    let stateService: StateService;
    let distributorOnboardingFacade: DistributorOnboardingFacade;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      failureSubject = new Subject<void>();
      distributorOnboardingFacade.isLoadIntegrationsFailure$ = failureSubject.asObservable();
    });

    it('should show spinner and call getIntegrations', () => {
      component['loadIntegrations']();
      const showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      const getIntegrationsSpy = jest.spyOn(distributorOnboardingFacade, 'getIntegrations');

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(getIntegrationsSpy).toHaveBeenCalled();
    });

    it('should hide spinner and show error toast when load integrations fails', () => {
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      component.isLoading = true;
      component['loadIntegrations']();

      failureSubject.next();

      expect(component.isLoading).toBe(false);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(showToastMessageSpy).toHaveBeenCalledWith(new ToastMessageConfig('Failed to load integrations.', 'error'));
    });

    it('should update integrations data when integrations are loaded', () => {
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      const integrations = [
        {
          id: '1',
          status: IntegrationStatusEnum.Completed,
        },
        {
          id: '2',
          status: IntegrationStatusEnum.Pending,
        },
        {
          id: '3',
          status: IntegrationStatusEnum.Resumed,
        },
      ] as any;

      component.isLoading = true;
      component['loadIntegrations']();
      integrationsSubject.next(integrations);

      expect(component.isLoading).toBe(false);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(component.allIntegrations).toEqual(integrations);
      expect(component.integrations).toEqual([integrations[1], integrations[2]]);

      expect(component.totalOfIntegrations).toBe(3);
      expect(component.totalOfInactiveIntegrations).toBe(1);
      expect(component.totalOfActiveIntegrations).toBe(2);
    });

    it('should ignore null integrations emitted by observable', () => {
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');

      component['loadIntegrations']();

      integrationsSubject.next(null as unknown as Array<Integration>);

      expect(component.allIntegrations).toStrictEqual([]);
      expect(hideSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  describe('loadIntegrationDetails', () => {
    let stateService: StateService;
    let distributorOnboardingFacade: DistributorOnboardingFacade;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      failureSubject = new Subject<void>();
      integrationDetailsSubject = new Subject<IntegrationDetails>();

      distributorOnboardingFacade.integrationDetails$ = integrationDetailsSubject.asObservable();
      distributorOnboardingFacade.isLoadIntegrationDetailsFailure$ = failureSubject.asObservable();
    });

    it('should call getIntegrationDetails', () => {
      const getIntegrationDetailsSpy = jest.spyOn(distributorOnboardingFacade, 'getIntegrationDetails');

      component['loadIntegrationDetails']('123');

      expect(getIntegrationDetailsSpy).toHaveBeenCalledWith('123');
    });

    it('should show error toast when load integration details fails', () => {
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      component.showInternalSpinner = true;
      component['loadIntegrationDetails']('123');

      failureSubject.next();

      expect(component.showInternalSpinner).toBe(false);
      expect(showToastMessageSpy).toHaveBeenCalledWith(
        new ToastMessageConfig('Failed to load integration details.', 'error')
      );
    });

    it('should ignore null integration details emitted by observable', () => {
      component['loadIntegrationDetails']('123');

      integrationDetailsSubject.next(null as unknown as IntegrationDetails);

      expect(component.integrationDetails).toBeNull();
    });
  });

  describe('onPanelOpened', () => {
    it('should call loadIntegrationDetails with the right integrationId when different integrationId is emitted', () => {
      const loadIntegrationDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails');

      component.integrationDetails = { integrationId: '123' } as IntegrationDetails;
      component.onPanelOpened('456');

      expect(loadIntegrationDetailsSpy).toHaveBeenCalledWith('456');
    });

    it('should reset stepperItems and integrationDetails objects when different integrationId is emitted', () => {
      component.integrationDetails = { integrationId: '123' } as IntegrationDetails;

      component.onPanelOpened('456');

      expect(component.integrationDetails).toBeNull();
      expect(component.stepperItems).toEqual([]);
    });

    it('should not call loadIntegrationDetails when the same integrationId is emitted', () => {
      const loadIntegrationDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails');

      component.integrationDetails = { integrationId: '123' } as IntegrationDetails;
      component.onPanelOpened('123');

      expect(loadIntegrationDetailsSpy).not.toHaveBeenCalled();
    });

    it('should populate integrationDetails object properly when loadIntegrationDetails emits data', () => {
      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Manual,
        transitions: [
          {
            transitionId: 't1',
            isPaused: false,
            totalPausedTimeSec: 0,
            transitionStatus: TransitionStatusEnum.IntegrationStarted,
          } as Transition,
          {
            transitionId: 't2',
            isPaused: false,
            totalPausedTimeSec: 0,
            finishedDateTimeUtc: '2024-01-01T00:00:00Z',
            transitionStatus: TransitionStatusEnum.KickoffCall,
          } as Transition,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.showInternalSpinner = true;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      expect(component.showInternalSpinner).toBe(false);
      expect(component.integrationDetails).toEqual(integrationDetails);
    });

    it('should set lastCompletedTransition to empty string when no transition has finishedDateTimeUtc', () => {
      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Manual,
        transitions: [
          {
            transitionId: 't1',
            isPaused: false,
            totalPausedTimeSec: 0,
            transitionStatus: TransitionStatusEnum.IntegrationStarted,
          } as Transition,
          {
            transitionId: 't2',
            isPaused: false,
            totalPausedTimeSec: 0,
            transitionStatus: TransitionStatusEnum.KickoffCall,
          } as Transition,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      expect(component.lastCompletedTransition).toBe('');
    });

    it('should map stage children to stepperItems children with correct transitionStep data', () => {
      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Pricing,
        transitions: [
          {
            transitionId: 'tr-testing',
            isPaused: false,
            isPending: false,
            totalPausedTimeSec: 0,
            transitionStatus: TransitionStatusEnum.TestingAndValidation,
            transitionSteps: [
              {
                transitionStepId: 'step-1',
                transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
                isPaused: false,
                isPending: false,
                totalPausedTimeSec: 10,
                createdDateTimeUtc: '2024-01-01T00:00:00Z',
                finishedDateTimeUtc: '2024-01-02T00:00:00Z',
              },
            ],
          } as any,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      const testingStage = component.stepperItems.find(
        (item) => item.label === new WorkflowPipe().transform(TransitionStatusEnum.TestingAndValidation)
      );

      expect(testingStage?.children).toBeDefined();
      expect(testingStage?.children?.length).toBeGreaterThan(0);

      const productFileChild = testingStage?.children?.find((child: any) => child.id === 'step-1');
      expect(productFileChild).toBeDefined();
      expect(productFileChild?.holdTime).toBe(10);

      const boomiChild = testingStage?.children?.find((child: any) => child.id === undefined);
      expect(boomiChild).toBeDefined();
    });

    it('should fall back to 0 in totalActiveTime reduce when stepperItem activeTime is undefined', () => {
      jest.spyOn(component, 'getStepperActiveTime').mockReturnValue(undefined as any);
      jest.spyOn(component, 'getActiveTime').mockReturnValue(undefined as any);

      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Manual,
        transitions: [
          {
            transitionId: 't1',
            transitionStatus: TransitionStatusEnum.IntegrationStarted,
            isPaused: false,
            isPending: false,
            totalPausedTimeSec: 0,
          } as Transition,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      expect(component.totalActiveTime).toBe(0);
    });

    it('should set activeTime to 0 when the transitionStatus is IntegrationCompleted', () => {
      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Manual,
        createdDateTimeUtc: '2024-01-01T00:00:00Z',
        transitions: [
          {
            transitionId: 'tr-completed',
            transitionStatus: TransitionStatusEnum.IntegrationCompleted,
            isPaused: false,
            isPending: false,
            totalPausedTimeSec: 0,
            createdDateTimeUtc: '2024-01-01T00:00:00Z',
            finishedDateTimeUtc: '2024-01-02T00:00:00Z',
          } as Transition,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      const completedStage = component.stepperItems.find(
        (item) => item.label === new WorkflowPipe().transform(TransitionStatusEnum.IntegrationCompleted)
      );

      expect(completedStage).toBeDefined();
      expect(completedStage?.activeTime).toBe(0);
    });

    it('should use getStepperActiveTime for a regular (non-IntegrationStarted, non-IntegrationCompleted) stage', () => {
      const getStepperActiveTimeSpy = jest.spyOn(component, 'getStepperActiveTime').mockReturnValue(300);

      const integrationDetails = {
        integrationId: '123',
        distributorName: 'Distributor 1',
        type: IntegrationTypeEnum.Manual,
        createdDateTimeUtc: '2024-01-01T00:00:00Z',
        transitions: [
          {
            transitionId: 'tr-kickoff',
            transitionStatus: TransitionStatusEnum.KickoffCall,
            isPaused: false,
            isPending: false,
            totalPausedTimeSec: 0,
            createdDateTimeUtc: '2024-01-01T00:00:00Z',
            finishedDateTimeUtc: '2024-01-01T00:05:00Z',
          } as Transition,
        ] as Array<Transition>,
      } as IntegrationDetails;

      component.onPanelOpened('123');
      integrationDetailsSubject.next(integrationDetails);

      const kickoffStage = component.stepperItems.find(
        (item) => item.label === new WorkflowPipe().transform(TransitionStatusEnum.KickoffCall)
      );

      expect(kickoffStage).toBeDefined();
      expect(getStepperActiveTimeSpy).toHaveBeenCalled();
      expect(kickoffStage?.activeTime).toBe(300);
    });
  });

  it('should emit an event to open the update history modal when onViewHistoryClick is called', () => {
    const emitSpy = jest.spyOn(component.openUpdateHistoryModalEvent, 'emit');
    const integrationId = '1234';

    component.onViewHistoryClick(integrationId);

    expect(emitSpy).toHaveBeenCalledWith(integrationId);
  });

  it('should emit the right event with the right payload when addCommentClick is called', () => {
    const emitSpy = jest.spyOn(component.openManageCommentModalEvent, 'emit');
    const integrationId = '1234';

    component.addCommentClick(integrationId);

    expect(emitSpy).toHaveBeenCalledWith({
      operation: OperationEnum.Add,
      comment: undefined,
      integrationId: integrationId,
    });
  });

  it('should emit the right event with the right payload when editCommentClick is called', () => {
    const emitSpy = jest.spyOn(component.openManageCommentModalEvent, 'emit');
    const comment = { commentId: '123', commentText: 'Test comment' } as Comment;

    component.editCommentClick(comment);

    expect(emitSpy).toHaveBeenCalledWith({ operation: OperationEnum.Edit, comment: comment, integrationId: undefined });
  });

  it('should set the commentId with the right value and open modal when deleteCommentClick is called', () => {
    let sharedApiService = TestBed.inject(SharedApiService);
    let translocoService = TestBed.inject(TranslocoService);
    let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

    const translations: Record<string, string> = {
      'distributorIntegrations.infoModal.title': 'Fake Title',
      'distributorIntegrations.infoModal.message': 'Fake Message',
      'distributorIntegrations.infoModal.delete': 'Delete',
      'distributorIntegrations.infoModal.cancel': 'Cancel',
    };

    jest.spyOn(translocoService, 'translate').mockImplementation((key: any) => translations[key] ?? key);

    component.commentId = '';
    component.deleteCommentClick('123');

    expect(component.commentId).toBe('123');
    expect(showModalSpy).toHaveBeenCalledWith({
      id: 'infoModal',
      title: 'Fake Title',
      subtitle: 'Fake Message',
      primaryBtnText: 'Delete',
      secondaryBtnText: 'Cancel',
      useEvents: true,
      width: '475',
    });
  });

  it('should reset commentId on onCancel', () => {
    let subject = new Subject<void>();
    let sharedApiService = TestBed.inject(SharedApiService);
    sharedApiService.onCancel$ = subject.asObservable();

    fixture = TestBed.createComponent(DistributorIntegrationsComponent);
    component = fixture.componentInstance;
    component.commentId = '123';

    fixture.detectChanges();
    subject.next();

    expect(component.commentId).toBe('');
  });

  describe('onOperationCompleted', () => {
    it('should call loadIntegrationDetails if integrationDetails is defined', () => {
      component.integrationDetails = { integrationId: '123', isPaused: false, isPending: true } as IntegrationDetails;
      const loadIntegrationDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails');

      component.onOperationCompleted();

      expect(loadIntegrationDetailsSpy).toHaveBeenCalledWith('123');
    });

    it('should not call loadIntegrationDetails if integrationDetails is not defined', () => {
      component.integrationDetails = null;
      const loadIntegrationDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails');

      component.onOperationCompleted();

      expect(loadIntegrationDetailsSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSubmitEvent', () => {
    it('should call updateComment with the right parameters when onSubmitEvent is triggered', () => {
      let subject = new Subject<void>();
      let sharedApiService = TestBed.inject(SharedApiService);
      sharedApiService.onSubmit$ = subject.asObservable();

      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
      const updateCommentSpy = jest.spyOn(distributorOnboardingFacade, 'updateComment');

      fixture = TestBed.createComponent(DistributorIntegrationsComponent);
      component = fixture.componentInstance;
      component.commentId = '123';

      fixture.detectChanges();
      subject.next();

      expect(component.showInternalSpinner).toBe(true);
      expect(updateCommentSpy).toHaveBeenCalledWith('123', [{ op: 'add', path: '/IsDeleted', value: true }]);
    });

    it('should show error toast when updateComment fails', () => {
      let subject = new Subject<void>();
      let sharedApiService = TestBed.inject(SharedApiService);
      sharedApiService.onSubmit$ = subject.asObservable();

      let stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
      const updateCommentSpy = jest.spyOn(distributorOnboardingFacade, 'updateComment');
      distributorOnboardingFacade.isModifyCommentFailure$ = failureSubject.asObservable();

      fixture = TestBed.createComponent(DistributorIntegrationsComponent);
      component = fixture.componentInstance;
      component.commentId = '123';

      fixture.detectChanges();
      subject.next();
      failureSubject.next();

      expect(component.showInternalSpinner).toBe(false);
      expect(showToastMessageSpy).toHaveBeenCalledWith(new ToastMessageConfig('Failed to delete comment.', 'error'));
      expect(updateCommentSpy).toHaveBeenCalled();
    });

    it('should show success toast when updateComment succeeds', () => {
      let subject = new Subject<void>();
      let sharedApiService = TestBed.inject(SharedApiService);
      sharedApiService.onSubmit$ = subject.asObservable();

      let stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);
      const updateCommentSpy = jest.spyOn(distributorOnboardingFacade, 'updateComment');
      distributorOnboardingFacade.isModifyCommentSuccess$ = succeedSubject.asObservable();

      fixture = TestBed.createComponent(DistributorIntegrationsComponent);
      component = fixture.componentInstance;
      component.commentId = '123';

      fixture.detectChanges();
      subject.next();
      succeedSubject.next(undefined);

      expect(showToastMessageSpy).toHaveBeenCalledWith(
        new ToastMessageConfig('Comment deleted successfully.', 'success')
      );
      expect(updateCommentSpy).toHaveBeenCalled();
    });
  });

  describe('showTestingAndValidationSection', () => {
    it('should return false when integrationDetails is null', () => {
      component.integrationDetails = null;
      expect(component.showTestingAndValidationSection).toBe(false);
    });

    it('should return false when isPaused is true', () => {
      component.integrationDetails = {
        isPaused: true,
        isPending: false,
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
      } as any;
      expect(component.showTestingAndValidationSection).toBe(false);
    });

    it('should return false when isPending is true', () => {
      component.integrationDetails = {
        isPaused: false,
        isPending: true,
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
      } as any;
      expect(component.showTestingAndValidationSection).toBe(false);
    });

    it('should return false when type is not Pricing', () => {
      component.integrationDetails = {
        isPaused: false,
        isPending: false,
        type: IntegrationTypeEnum.Manual,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
      } as any;
      expect(component.showTestingAndValidationSection).toBe(false);
    });

    it('should return false when currentTransitionStatus is not TestingAndValidation', () => {
      component.integrationDetails = {
        isPaused: false,
        isPending: false,
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.Discovery,
      } as any;
      expect(component.showTestingAndValidationSection).toBe(false);
    });

    it('should return true when all conditions are met', () => {
      component.integrationDetails = {
        isPaused: false,
        isPending: false,
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
      } as any;
      expect(component.showTestingAndValidationSection).toBe(true);
    });
  });

  describe('getStepperStatus', () => {
    it('should return OnHold when transition isPaused', () => {
      expect(component.getStepperStatus({ isPaused: true })).toBe(StepperItemStatus.OnHold);
    });

    it('should return Pending when transition isPending', () => {
      expect(component.getStepperStatus({ isPaused: false, isPending: true })).toBe(StepperItemStatus.Pending);
    });

    it('should return Completed when transition has finishedDateTimeUtc', () => {
      expect(component.getStepperStatus({ isPaused: false, isPending: false, finishedDateTimeUtc: '2024-01-01' })).toBe(
        StepperItemStatus.Completed
      );
    });

    it('should return Current when transition has createdDateTimeUtc but not finished', () => {
      expect(
        component.getStepperStatus({
          isPaused: false,
          isPending: false,
          finishedDateTimeUtc: null,
          createdDateTimeUtc: '2024-01-01',
        })
      ).toBe(StepperItemStatus.Current);
    });

    it('should return ToDo when transition is null', () => {
      expect(component.getStepperStatus(null)).toBe(StepperItemStatus.ToDo);
    });

    it('should return ToDo when transition has no dates', () => {
      expect(
        component.getStepperStatus({
          isPaused: false,
          isPending: false,
          finishedDateTimeUtc: null,
          createdDateTimeUtc: null,
        })
      ).toBe(StepperItemStatus.ToDo);
    });
  });

  describe('getActiveTime', () => {
    it('should return the correct number of seconds between two valid dates', () => {
      const result = component.getActiveTime('2024-01-01T00:00:00', '2024-01-01T00:01:00');
      expect(result).toBe(60);
    });

    it('should return 0 when created date is invalid', () => {
      expect(component.getActiveTime('invalid', '2024-01-01T00:01:00')).toBe(0);
    });

    it('should return 0 when finished date is invalid', () => {
      expect(component.getActiveTime('2024-01-01T00:00:00', 'invalid')).toBe(0);
    });

    it('should return 0 when both dates are undefined', () => {
      expect(component.getActiveTime(undefined as any, undefined as any)).toBe(0);
    });
  });

  describe('getStepperActiveTime', () => {
    it('should call getActiveTime with transition created and finished dates', () => {
      const getActiveTimeSpy = jest.spyOn(component, 'getActiveTime').mockReturnValue(120);
      const transition = { createdDateTimeUtc: '2024-01-01T00:00:00', finishedDateTimeUtc: '2024-01-01T00:02:00' };

      const result = component.getStepperActiveTime(transition);

      expect(getActiveTimeSpy).toHaveBeenCalledWith(transition.createdDateTimeUtc, transition.finishedDateTimeUtc);
      expect(result).toBe(120);
    });

    it('should handle null transition gracefully', () => {
      expect(component.getStepperActiveTime(null)).toBe(0);
    });
  });

  describe('toggleHoldStatus', () => {
    it('should emit PlaceOnHold event when isOnHold is true', () => {
      const emitSpy = jest.spyOn(component.openWorkflowTransitionModalEvent, 'emit');
      const integration = { integrationId: '123' } as IntegrationDetails;

      component.toggleHoldStatus(integration);

      expect(emitSpy).toHaveBeenCalledWith({ operation: OperationEnum.PlaceOnHold, integration });
    });

    it('should emit Resume event when isOnHold is false', () => {
      const emitSpy = jest.spyOn(component.openWorkflowTransitionModalEvent, 'emit');
      const integration = { integrationId: '123' } as IntegrationDetails;

      component.toggleHoldStatus(integration, false);

      expect(emitSpy).toHaveBeenCalledWith({ operation: OperationEnum.Resume, integration });
    });
  });

  describe('togglePendingStatus', () => {
    const integration = {
      integrationId: 'int-1',
      type: IntegrationTypeEnum.Manual,
      currentTransitionStatus: TransitionStatusEnum.Discovery,
      transitions: [{ transitionId: 'tr-1', transitionSteps: [] }],
    } as any as IntegrationDetails;

    it('should call updateTransition with IsPending=false', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);

      component.togglePendingStatus(integration);

      expect(facade.updateTransition).toHaveBeenCalledWith('tr-1', [{ op: 'add', path: '/IsPending', value: false }]);
    });

    it('should show success toast and reload details on modify success (non-Pricing/TestingAndValidation)', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionSuccess$ = succeedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      const loadDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails').mockImplementation(() => {});

      component.togglePendingStatus(integration);
      succeedSubject.next(undefined);
      tick(100);

      expect(component.showInternalSpinner).toBe(false);
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Integration moved in progress successfully.', type: 'success' })
      );
      expect(loadDetailsSpy).toHaveBeenCalledWith('int-1');
    }));

    it('should call createTransitionStep on modify success when Pricing + TestingAndValidation', fakeAsync(() => {
      const pricingTestingIntegration = {
        integrationId: 'int-2',
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
        transitions: [{ transitionId: 'tr-2', transitionSteps: [] }],
      } as any as IntegrationDetails;

      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionSuccess$ = succeedSubject.asObservable();
      const createTransitionStepSpy = jest.spyOn(component, 'createTransitionStep');

      component.togglePendingStatus(pricingTestingIntegration);
      succeedSubject.next(undefined);
      tick(100);

      expect(createTransitionStepSpy).toHaveBeenCalledWith('tr-2', 'int-2');
    }));

    it('should show error toast on modify transition failure', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionFailure$ = failureSubject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.togglePendingStatus(integration);
      failureSubject.next();
      tick(100);

      expect(component.showInternalSpinner).toBe(false);
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to move integration in progress.', type: 'error' })
      );
    }));
  });

  describe('showWarningModal', () => {
    it('should call sharedApi.showModal with translated strings', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const sharedApi = TestBed.inject(SharedApiService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key: any) => key);

      component['showWarningModal']('testingAndValidationWarning');

      expect(sharedApi.showModal).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'distributorIntegrations.warningModal.title',
          subtitle: 'distributorIntegrations.warningModal.testingAndValidationWarning',
        })
      );
    });
  });

  describe('onMarkComplete', () => {
    it('should call createTransitionStep with BoomiConnectionTesting when status is Current', () => {
      const createTransitionStepSpy = jest.spyOn(component, 'createTransitionStep');
      const integration = { integrationId: 'int-1' } as IntegrationDetails;

      component.onMarkComplete(integration, 'tr-1', StepperItemStatus.Current);

      expect(component.showInternalSpinner).toBe(true);
      expect(createTransitionStepSpy).toHaveBeenCalledWith(
        'tr-1',
        'int-1',
        TransitionStepStatusEnum.BoomiConnectionTesting
      );
    });

    it('should show warning modal when status is not Current', () => {
      const showWarningModalSpy = jest.spyOn(component as any, 'showWarningModal');
      const integration = { integrationId: 'int-1' } as IntegrationDetails;

      component.onMarkComplete(integration, 'tr-1', StepperItemStatus.Completed);

      expect(showWarningModalSpy).toHaveBeenCalledWith('productFileWarning');
    });
  });

  describe('createTransitionStep', () => {
    it('should call facade.createTransitionStep with correct parameters', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);

      component.createTransitionStep('tr-1', 'int-1');

      expect(facade.createTransitionStep).toHaveBeenCalledWith({
        transitionId: 'tr-1',
        transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
        startTransitionStep: true,
      });
    });

    it('should show success toast and reload details on step success', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionStepSuccess$ = succeedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      const loadDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails').mockImplementation(() => {});

      component.createTransitionStep('tr-1', 'int-1');
      succeedSubject.next(undefined);
      tick(100);

      expect(component.showInternalSpinner).toBe(false);
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Next step started successfully.', type: 'success' })
      );
      expect(loadDetailsSpy).toHaveBeenCalledWith('int-1');
    }));

    it('should show error toast on step failure', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionFailure$ = failureSubject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.createTransitionStep('tr-1', 'int-1');
      failureSubject.next();
      tick(100);

      expect(component.showInternalSpinner).toBe(false);
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to start the next step.', type: 'error' })
      );
    }));
  });

  describe('completeCurrentStep', () => {
    it('should show warning modal when TestingAndValidation + Pricing + sub-steps not completed', () => {
      const showWarningModalSpy = jest.spyOn(component as any, 'showWarningModal');
      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
        transitions: [
          {
            transitionStatus: TransitionStatusEnum.TestingAndValidation,
            transitionSteps: [{ finishedDateTimeUtc: null }],
          },
        ],
      } as any;

      component.completeCurrentStep(integration);

      expect(showWarningModalSpy).toHaveBeenCalledWith('testingAndValidationWarning');
    });

    it('should emit Advance event when startNextStep is false', () => {
      const emitSpy = jest.spyOn(component.openWorkflowTransitionModalEvent, 'emit');
      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Manual,
        currentTransitionStatus: TransitionStatusEnum.Discovery,
        transitions: [],
      } as any;

      component.completeCurrentStep(integration, false);

      expect(emitSpy).toHaveBeenCalledWith({ operation: OperationEnum.Advance, integration });
    });

    it('should call createTransition and show success toast on success (regular next step)', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionSuccess$ = succeedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      const loadDetailsSpy = jest.spyOn(component as any, 'loadIntegrationDetails');
      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Manual,
        currentTransitionStatus: TransitionStatusEnum.Discovery,
        transitions: [],
      } as any;

      component.completeCurrentStep(integration);
      succeedSubject.next({ transitionId: 'tr-new' });
      tick(100);

      expect(facade.createTransition).toHaveBeenCalled();
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Next step started successfully.', type: 'success' })
      );
      expect(loadDetailsSpy).toHaveBeenCalledWith('int-1');
    }));

    it('should call createTransitionStep when next step is TestingAndValidation + Pricing', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionSuccess$ = succeedSubject.asObservable();
      const createTransitionStepSpy = jest.spyOn(component, 'createTransitionStep');
      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.BuildAndConfigure,
        transitions: [],
      } as any;

      component.completeCurrentStep(integration);
      succeedSubject.next({ transitionId: 'tr-new' });
      tick(100);

      expect(createTransitionStepSpy).toHaveBeenCalledWith('tr-new', 'int-1');
    }));

    it('should close panel, reload integrations and show completed toast when next step is IntegrationCompleted', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionSuccess$ = succeedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      const loadIntegrationsSpy = jest.spyOn(component as any, 'loadIntegrations');
      component.expansionPanel = { close: jest.fn() } as any;

      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Manual,
        currentTransitionStatus: TransitionStatusEnum.TransitionToSupport,
        transitions: [],
      } as any;

      component.completeCurrentStep(integration);
      succeedSubject.next({ transitionId: 'tr-new' });
      tick(100);

      expect(component.expansionPanel.close).toHaveBeenCalled();
      expect(component.selectedIntegrationId).toBeNull();
      expect(loadIntegrationsSpy).toHaveBeenCalled();
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Integration completed successfully.', type: 'success' })
      );
    }));

    it('should show error toast on transition failure', fakeAsync(() => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionFailure$ = failureSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      const integration = {
        integrationId: 'int-1',
        type: IntegrationTypeEnum.Manual,
        currentTransitionStatus: TransitionStatusEnum.Discovery,
        transitions: [],
      } as any;

      component.completeCurrentStep(integration);
      failureSubject.next();
      tick(100);

      expect(component.showInternalSpinner).toBe(false);
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to start the next step.', type: 'error' })
      );
    }));
  });

  describe('ngOnDestroy', () => {
    it('should complete the destroy$ subject', () => {
      const nextSpy = jest.spyOn((component as any).destroy$, 'next');
      const completeSpy = jest.spyOn((component as any).destroy$, 'complete');

      component.ngOnDestroy();

      expect(nextSpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });

  describe('noIntegrationsMessage', () => {
    let translocoService: TranslocoService;

    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);

      const translations: Record<string, string> = {
        'distributorIntegrations.noIntegrations': 'No integrations found',
        'distributorIntegrations.inactiveIntegrations': 'Inactive integrations found',
        'distributorIntegrations.infoMessage': 'Info Message',
      };

      jest.spyOn(translocoService, 'translate').mockImplementation((key: any) => translations[key] ?? key);
    });

    it('should return noIntegrations translation when searchTerm exists', () => {
      component.searchTerm = 'test';

      const result = component.noIntegrationsMessage;

      expect(translocoService.translate).toHaveBeenCalledWith('distributorIntegrations.noIntegrations');
      expect(result).toBe('No integrations found');
    });

    it('should return noIntegrations translation when appliedFilters has items', () => {
      component.appliedFilters = ['filter1'];

      const result = component.noIntegrationsMessage;

      expect(translocoServiceStub.translate).toHaveBeenCalledWith('distributorIntegrations.noIntegrations');
      expect(result).toBe('No integrations found');
    });

    it('should return inactiveIntegrations when status is inactive and no integrations', () => {
      component.selectedStatus = 'inactive';
      component.integrations = [];

      const result = component.noIntegrationsMessage;

      expect(translocoServiceStub.translate).toHaveBeenCalledWith('distributorIntegrations.inactiveIntegrations');
      expect(result).toBe('Inactive integrations found');
    });

    it('should return infoMessage by default', () => {
      component.searchTerm = '';
      component.appliedFilters = [];
      component.selectedStatus = 'active';
      component.integrations = [1] as any;

      const result = component.noIntegrationsMessage;

      expect(translocoServiceStub.translate).toHaveBeenCalledWith('distributorIntegrations.infoMessage');
      expect(result).toBe('Info Message');
    });
  });
});
