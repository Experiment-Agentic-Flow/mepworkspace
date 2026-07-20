import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IntegratedDistributorsComponent } from './integrated-distributors.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { of, Subject } from 'rxjs';
import {
  ExtractReport as ExtractReportRequest,
  ExtractTypeEnum,
  IntegratedDistributor,
  IntegratedDistributorsFilters,
} from '@hcworkspace/admin-assist-portal/app';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsGridComponent } from '../components/integrated-distributors-grid/integrated-distributors-grid.component';

describe('IntegratedDistributorsComponent', () => {
  let failureSubject: Subject<any>;
  let stateServiceStub: Partial<StateService>;
  let translocoServiceStub: Partial<TranslocoService>;

  let component: IntegratedDistributorsComponent;
  let fixture: ComponentFixture<IntegratedDistributorsComponent>;

  let mockIntegratedDistributorsGrid = {
    exportToExcel: jest.fn(),
  } as Partial<IntegratedDistributorsGridComponent>;

  let mockIntegratedDistributors = [
    {
      companyId: 1,
      companyName: 'Distributor A',
      directConnectEnabled: false,
      isIntegratedForPricing: false,
      isIntegratedForProcurement: false,
      transactionalBillingEnabled: false,
    } as IntegratedDistributor,
    {
      companyId: 2,
      companyName: 'Distributor B',
      directConnectEnabled: true,
      isIntegratedForPricing: false,
      isIntegratedForProcurement: false,
      transactionalBillingEnabled: false,
    } as IntegratedDistributor,
    {
      companyId: 3,
      companyName: 'Distributor C',
      directConnectEnabled: true,
      isIntegratedForPricing: true,
      isIntegratedForProcurement: false,
      transactionalBillingEnabled: false,
    } as IntegratedDistributor,
    {
      companyId: 4,
      companyName: 'Distributor D',
      directConnectEnabled: true,
      isIntegratedForPricing: true,
      isIntegratedForProcurement: true,
      transactionalBillingEnabled: false,
    } as IntegratedDistributor,
    {
      companyId: 5,
      companyName: 'Distributor E',
      directConnectEnabled: true,
      isIntegratedForPricing: true,
      isIntegratedForProcurement: true,
      transactionalBillingEnabled: true,
    } as IntegratedDistributor,
  ];

  beforeEach(() => {
    failureSubject = new Subject();

    stateServiceStub = {
      showSpinner: jest.fn(),
      hideSpinner: jest.fn(),
      showToastMessage: jest.fn(),
      extractReport: jest.fn(),
      filterIntegratedDistributors: jest.fn(),
      integratedDistributorsResults$: new Subject<IntegratedDistributor[]>(),
      integratedDistributorsFilters$: new Subject<IntegratedDistributorsFilters>(),
      isExtractReportFailure$: failureSubject.asObservable(),
    } as Partial<StateService>;

    translocoServiceStub = {
      translate: jest.fn().mockReturnValue(of('test-message')),
    } as Partial<TranslocoService>;

    TestBed.configureTestingModule({
      declarations: [IntegratedDistributorsComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(IntegratedDistributorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should trigger report extraction', () => {
      const stateService = TestBed.inject(StateService);
      const expectedRequest: ExtractReportRequest = {
        extractType: ExtractTypeEnum.IntegratedDistributors,
        pageNumber: 1,
        pageSize: 1000,
      };

      const filterIntegratedDistributorsSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
      const showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      const extractReportSpy = jest.spyOn(stateService, 'extractReport');

      expect(filterIntegratedDistributorsSpy).toHaveBeenCalledWith(null);
      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(extractReportSpy).toHaveBeenCalledWith(expectedRequest);
    });

    it('should calculate the counters correctly when data is received', () => {
      const stateService = TestBed.inject(StateService);
      (stateServiceStub.integratedDistributorsResults$ as any) = of(mockIntegratedDistributors);
      component.ngOnInit();

      const showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(component.integratedDistributors).toEqual(mockIntegratedDistributors);
      expect(component.integratedDistributorsStats).toEqual({
        directConnectEnabled: 4,
        isIntegratedForPricing: 3,
        isIntegratedForProcurement: 2,
        transactionalBillingEnabled: 1,
      });
      expect(hideSpinnerSpy).toHaveBeenCalled();
    });

    it('should not calculate the counters when no data is received', () => {
      const stateService = TestBed.inject(StateService);
      (stateServiceStub.integratedDistributorsResults$ as any) = of([]);
      component.ngOnInit();

      const showSpinnerSpy = jest.spyOn(stateService, 'showSpinner');
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');

      expect(showSpinnerSpy).toHaveBeenCalled();
      expect(component.integratedDistributors).toEqual([]);
      expect(component.integratedDistributorsStats).toEqual({
        directConnectEnabled: 0,
        isIntegratedForPricing: 0,
        isIntegratedForProcurement: 0,
        transactionalBillingEnabled: 0,
      });
      expect(hideSpinnerSpy).not.toHaveBeenCalled();
    });

    it('should call setActiveFilters when integratedDistributorsFilters have changed', () => {
      const stateService = TestBed.inject(StateService);
      const setActiveFiltersSpy = jest.spyOn(component, 'setActiveFilters');
      const filters = new IntegratedDistributorsFilters();

      component.filters = new IntegratedDistributorsFilters();
      (stateService.integratedDistributorsFilters$ as Subject<any>).next(filters);

      expect(component.filters).toEqual(filters);
      expect(setActiveFiltersSpy).toHaveBeenCalled();
    });

    [null, undefined].forEach((value) => {
      it(`should not call setActiveFilters when integratedDistributorsFilters are ${value}`, () => {
        const stateService = TestBed.inject(StateService);
        const setActiveFiltersSpy = jest.spyOn(component, 'setActiveFilters');
        const filters = value;

        component.filters = new IntegratedDistributorsFilters();
        (stateService.integratedDistributorsFilters$ as Subject<any>).next(filters);

        expect(component.filters).toEqual(value);
        expect(setActiveFiltersSpy).not.toHaveBeenCalled();
      });
    });

    it('should handle isExtractReportFailure$ by hiding spinner and showing toast message', () => {
      const stateService = TestBed.inject(StateService);
      const translocoService = TestBed.inject(TranslocoService);
      const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
      const toastSpy = jest.spyOn(stateService, 'showToastMessage');
      const translateSpy = jest.spyOn(translocoService, 'translate');
      component.isLoading = true;

      failureSubject.next(true);

      expect(component.isLoading).toBe(false);
      expect(hideSpinnerSpy).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('integratedDistributors.failToastMessage');
      expect(toastSpy).toHaveBeenCalled();
    });

    it('should call filterIntegratedDistributors when searchSubject emits a value', (done) => {
      const stateService = TestBed.inject(StateService);
      const filterSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
      const searchQuery = 'New Distributor';
      const expectedFilters = new IntegratedDistributorsFilters();
      expectedFilters.generalCompanyFilter = searchQuery;

      component.filters = new IntegratedDistributorsFilters();
      component.searchChanged({ target: { value: searchQuery } });

      expect(filterSpy).not.toHaveBeenCalledWith(expectedFilters);

      setTimeout(() => {
        expect(filterSpy).toHaveBeenCalledWith(expectedFilters);
        done();
      }, 305);
    });

    [null, undefined].forEach((value) => {
      it(`should call filterIntegratedDistributors when searchSubject emits a value and initialize a new IntegratedDistributorsFilters if the existing filter are ${value}`, (done) => {
        const stateService = TestBed.inject(StateService);
        const filterSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
        const searchQuery = 'New Distributor';
        const expectedFilters = new IntegratedDistributorsFilters();
        expectedFilters.generalCompanyFilter = searchQuery;

        component.filters = value as any;
        component.searchChanged({ target: { value: searchQuery } });

        expect(filterSpy).not.toHaveBeenCalledWith(expectedFilters);

        setTimeout(() => {
          expect(filterSpy).toHaveBeenCalledWith(expectedFilters);
          done();
        }, 305);
      });
    });

    it('should update component filters when stateService emits new filters', () => {
      const mockFilters = {
        generalCompanyFilter: 'initial',
        isActive: true,
      } as any;

      (stateServiceStub.integratedDistributorsFilters$ as Subject<any>).next(mockFilters);

      expect(component.filters).toEqual(mockFilters);
    });
  });

  describe('ngOnDestroy', () => {
    it('should emit and complete the unsubscribe subject to clean up subscriptions', () => {
      const nextSpy = jest.spyOn((component as any).unsubscribe$, 'next');
      const completeSpy = jest.spyOn((component as any).unsubscribe$, 'complete');

      component.ngOnDestroy();

      expect(nextSpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });

  describe('setActiveFilters', () => {
    it('should populate the active filters based on the filters returned from the state', () => {
      component.filters = {
        companyName: 'Test Company',
        companyId: 123,
      } as any;
      translocoServiceStub.translate = jest.fn((key: string) => {
        if (key.includes('companyId')) return 'Company ID';
        if (key.includes('companyName')) return 'Company Name';
        return key;
      }) as any;

      component.setActiveFilters();

      expect(component.activeFilters[0].id).toBe('companyId');
      expect(component.activeFilters[1].id).toBe('companyName');
      expect(component.activeFilters.length).toBe(2);
    });
  });

  describe('searchChanged', () => {
    it('should emit search subject', () => {
      const nextSpy = jest.spyOn((component as any).searchSubject$, 'next');
      const searchQuery = 'Test Search';

      component.searchChanged({ target: { value: searchQuery } });

      expect(nextSpy).toHaveBeenCalledWith(searchQuery);
    });
  });

  describe('onExportClick', () => {
    it('should emit search subject', () => {
      component.integratedDistributorsGrid = mockIntegratedDistributorsGrid as IntegratedDistributorsGridComponent;
      const exportToExcelSpy = jest.spyOn(component.integratedDistributorsGrid, 'exportToExcel');

      component.onExportClick();

      expect(exportToExcelSpy).toHaveBeenCalled();
    });
  });

  describe('onFiltersClick', () => {
    it('should emit openFilterPanelEvent', () => {
      const emitSpy = jest.spyOn(component.openFilterPanelEvent, 'emit');

      component.onFiltersClick();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onRemoveFilterClick', () => {
    it('should set the filter with the specific id to null and call filterIntegratedDistributors with updated filters', () => {
      const stateService = TestBed.inject(StateService);
      const filterSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
      const initialFilters = { companyName: 'Test Company', companyId: 123 } as IntegratedDistributorsFilters;
      const expectedFilters = { companyName: null, companyId: 123 } as IntegratedDistributorsFilters;

      component.filters = initialFilters;
      component.onRemoveFilterClick('companyName');

      expect(component.filters).toEqual(expectedFilters);
      expect(filterSpy).toHaveBeenCalledWith(expectedFilters);
    });
  });

  describe('onClearAllFiltersClick', () => {
    it('should set all filters to null except generalCompanyFilter and call filterIntegratedDistributors with updated filters', () => {
      const stateService = TestBed.inject(StateService);
      const filterSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
      const initialFilters = {
        generalCompanyFilter: 'Company',
        companyName: 'Test Company',
        companyId: 123,
      } as IntegratedDistributorsFilters;
      const expectedFilters = new IntegratedDistributorsFilters();
      expectedFilters.generalCompanyFilter = 'Company';

      component.filters = initialFilters;
      component.onClearAllFiltersClick();

      expect(component.filters).toEqual(expectedFilters);
      expect(filterSpy).toHaveBeenCalledWith(expectedFilters);
    });

    [null, undefined].forEach((value) => {
      it(`should set the generalCompanyFilter to null when the filters are ${value}`, () => {
        const stateService = TestBed.inject(StateService);
        const filterSpy = jest.spyOn(stateService, 'filterIntegratedDistributors');
        const expectedFilters = new IntegratedDistributorsFilters();

        component.filters = value as any;
        component.onClearAllFiltersClick();

        expect(component.filters).toEqual(expectedFilters);
        expect(filterSpy).toHaveBeenCalledWith(expectedFilters);
      });
    });
  });
});
