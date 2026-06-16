import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DistributorIntegrationsComponent } from './distributor-integrations.component';
import { StateService } from '../application-services/state.service';
import { Subject } from 'rxjs';
import { DistributorOnboardingFacade, Integration, IntegrationStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Report } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';

describe('DistributorIntegrationsComponent', () => {
  let component: DistributorIntegrationsComponent;
  let fixture: ComponentFixture<DistributorIntegrationsComponent>;
  let stateServiceMock: Partial<StateService>;
  let distributorOnboardingFacadeMock: Partial<DistributorOnboardingFacade>;
  let failureSubject = new Subject<void>();
  let integrationsSubject = new Subject<Array<Integration>>();
  let integrationsReportSubject = new Subject<any>();

  beforeEach(() => {
    Object.defineProperty(window.URL, 'createObjectURL', {
      writable: true,
      value: jest.fn(() => 'mock-url')
    });

    Object.defineProperty(window.URL, 'revokeObjectURL', {
      writable: true,
      value: jest.fn()
    });

    stateServiceMock = {
      showSpinner: jest.fn(),
      hideSpinner: jest.fn(),
      showToastMessage: jest.fn(),
    } as Partial<StateService>;

    distributorOnboardingFacadeMock = {
      getIntegrations: jest.fn(),
      generateIntegrationsReport: jest.fn(),
      integrations$: integrationsSubject.asObservable(),
      integrationsReport$: integrationsReportSubject.asObservable(),
      isLoadIntegrationsFailure$: failureSubject.asObservable(),
      isGenerateIntegrationsReportFailure$: failureSubject.asObservable()
    } as Partial<DistributorOnboardingFacade>;

    TestBed.configureTestingModule({
      declarations: [DistributorIntegrationsComponent],
      imports: [],
      providers: [
        { provide: StateService, useValue: stateServiceMock },
        { provide: DistributorOnboardingFacade, useValue: distributorOnboardingFacadeMock },
        provideZoneChangeDetection()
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

    [undefined, "", null].forEach((value) => {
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

      component.integrations = [
        { integrationId: '1' } as Integration,
        { integrationId: '2' } as Integration
      ];

      component.onExportClick();

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(generateReportSpy).toHaveBeenCalledWith({ integrationIds: ['1', '2'] });
    });

    it('should generate report and export to excel successfully', fakeAsync(() => {
      let stateService = TestBed.inject(StateService);
      let distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      const report = [{ distributorName: 'Distributor 1' }] as Report[];

      component.integrations = [
        { integrationId: 1 },
        { integrationId: 2 }
      ] as any;

      let exportToExcelSpy = jest.spyOn(component as any, 'exportToExcel');
      let showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      let hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      let showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');
      let generateReportSpy = jest.spyOn(distributorOnboardingFacade, 'generateIntegrationsReport');

      component.onExportClick();

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(generateReportSpy).toHaveBeenCalledWith({integrationIds: [1, 2]});

      integrationsReportSubject.next(report);
      tick(100);

      expect(exportToExcelSpy).toHaveBeenCalledWith(report);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(showToastMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Report generated successfully.',
          type: 'success'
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
          type: 'error'
        })
      );
    });
  });

  describe('formatTime', () => {
    it('should format time correctly', () => {
      let formatTimeSpy = jest.spyOn(component as any, 'formatTime' as any);

      const result = (component as any).formatTime(90061);

      expect(formatTimeSpy).toHaveBeenCalledWith(90061);
      expect(result).toBe('1d 1h 1m');
    });

    it('should return empty string when seconds is null', () => {
      const formatTimeSpy = jest.spyOn(component as any, 'formatTime');

      const result = (component as any).formatTime(null);

      expect(formatTimeSpy).toHaveBeenCalledWith(null);
      expect(result).toBe('');
    });
  });

  describe('saveFile', () => {
    it('should create a download link, click it, and revoke the URL', async () => {
      const mockBuffer = new ArrayBuffer(8);
      const mockWorkbook = {
        xlsx: {
          writeBuffer: jest.fn().mockResolvedValue(mockBuffer)
        }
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

      expect(service.integrations.every(i => i.type === 'TYPE_A')).toBe(true);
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
      integrationsSubject = new Subject<Array<Integration>>();

      distributorOnboardingFacade.integrations$ = integrationsSubject.asObservable();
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
      expect(showToastMessageSpy).toHaveBeenCalledWith(
        new ToastMessageConfig('Failed to load integrations.', 'error')
      );
    });

    it('should update integrations data when integrations are loaded', () => {
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      const integrations = [
        {
          id: '1',
          status: IntegrationStatusEnum.Completed
        },
        {
          id: '2',
          status: IntegrationStatusEnum.Pending
        },
        {
          id: '3',
          status: IntegrationStatusEnum.Resumed
        }
      ] as any;

      component.isLoading = true;
      component['loadIntegrations']();
      integrationsSubject.next(integrations);

      expect(component.isLoading).toBe(false);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(component.allIntegrations).toEqual(integrations);
      expect(component.integrations).toEqual([
        integrations[1],
        integrations[2]
      ]);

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
});
