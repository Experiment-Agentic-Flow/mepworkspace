import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FilterPanelComponent } from './filter-panel.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsTranslocoLoadService } from '../../services/integrated-distributors-transloco-load.service';
import { Subject } from 'rxjs';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { FilterTypePipe } from '@hcworkspace/admin-assist-portal/shared/model';
import { IntegratedDistributorsFilters } from '@hcworkspace/admin-assist-portal/app';

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  let stateServiceStub: Partial<StateService>;
  let translocoServiceStub: Partial<TranslocoService>;
  let translocoLoadServiceStub: Partial<IntegratedDistributorsTranslocoLoadService>;
  let filterTypePipeStub: Partial<FilterTypePipe>;

  beforeEach(() => {
    const isTranslationLoadedSubject = new Subject<boolean>();

    stateServiceStub = {
      integratedDistributorsFilters$: new Subject<IntegratedDistributorsFilters>(),
      filterIntegratedDistributors: jest.fn(),
    };

    translocoServiceStub = {
      translate: jest.fn(),
    };

    translocoLoadServiceStub = {
      isTranslationLoaded$: isTranslationLoadedSubject,
    };

    filterTypePipeStub = {
      transform: jest.fn((value: string) => {
        if (value.toLowerCase().includes('date')) return 'date';
        if (value.toLowerCase().includes('is')) return 'boolean';
        return 'text';
      }),
    };

    TestBed.configureTestingModule({
      declarations: [FilterPanelComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        DatePipe,
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: IntegratedDistributorsTranslocoLoadService, useValue: translocoLoadServiceStub },
        { provide: FilterTypePipe, useValue: filterTypePipeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should emit the latest controls when activeFilters changes', fakeAsync(() => {
      let emittedControls: any[] = [];
      const subscription = component.activeFilters$.subscribe((controls) => {
        emittedControls = controls;
      });

      component.addFilter();
      tick();

      expect(emittedControls.length).toBe(component.activeFilters.length);
      expect(emittedControls[0]).toBe(component.activeFilters.controls[0]);

      subscription.unsubscribe();
    }));

    it('should setup options when translations are loaded', () => {
      const setupFiltersSpy = jest.spyOn(component, 'setupFilterOptions').mockImplementation(() => {});
      const setupTimeSpy = jest.spyOn(component, 'setupTimeOptions').mockImplementation(() => {});

      component.ngOnInit();
      (translocoLoadServiceStub.isTranslationLoaded$ as Subject<any>).next(true);

      expect(setupFiltersSpy).toHaveBeenCalled();
      expect(setupTimeSpy).toHaveBeenCalled();
    });

    it('should open the panel when openModalEvent emits', () => {
      component.openModalEvent.emit();
      expect(component.isOpen).toBe(true);
    });

    it('should update and set filters when stateService emits new filters', () => {
      const mockFilters = { generalCompanyFilter: 'test', isActive: true } as any;
      const setFiltersSpy = jest.spyOn(component, 'setFilters');

      (stateServiceStub.integratedDistributorsFilters$ as Subject<any>).next(mockFilters);

      expect(component.filters).toEqual(mockFilters);
      expect(setFiltersSpy).toHaveBeenCalled();
    });
  });

  describe('setupFilterOptions', () => {
    it('should correctly populate and sort filterOptions in setupFilterOptions', () => {
      translocoServiceStub.translate = jest.fn((key: string) => {
        if (key.includes('companyName')) return 'Company Name';
        if (key.includes('companyId')) return 'Company ID';
        return key;
      }) as any;

      component.setupFilterOptions();

      const hasGeneralFilter = component.filterOptions.some((opt) => opt.id === 'generalCompanyFilter');
      expect(hasGeneralFilter).toBe(false);
      expect(component.filterOptions.length).toBeGreaterThan(0);
      expect(component.filterOptions[0].label).toBe('Company ID');
      expect(component.filterOptions[1].label).toBe('Company Name');
    });
  });

  describe('setupTimeOptions', () => {
    it('should generate 24 time options in setupTimeOptions', () => {
      const datePipe = TestBed.inject(DatePipe);
      jest.spyOn(datePipe, 'transform').mockImplementation((date, format) => {
        const d = date as Date;
        return `${d.getHours().toString().padStart(2, '0')}:00`;
      });

      component.setupTimeOptions();

      expect(component.timeOptions.length).toBe(24);
      expect(component.timeOptions[0]).toBe('00:00');
      expect(component.timeOptions[12]).toBe('12:00');
      expect(component.timeOptions[23]).toBe('23:00');
    });
  });

  describe('setFilters', () => {
    it('should call addFilter and return early if filters are null', () => {
      const addFilterSpy = jest.spyOn(component, 'addFilter');
      component.filters = null;

      component.setFilters();

      expect(addFilterSpy).toHaveBeenCalled();
      expect(component.activeFilters.length).toBe(1);
    });

    it('should sort the filters', () => {
      const addFilterSpy = jest.spyOn(component, 'addFilter');
      component.filters = {
        companyName: 'Test Company',
        companyId: 123,
      } as any;
      translocoServiceStub.translate = jest.fn((key: string) => {
        if (key.includes('companyId')) return 'Company ID';
        if (key.includes('companyName')) return 'Company Name';
        return key;
      }) as any;

      component.setFilters();

      expect(addFilterSpy).toHaveBeenCalledTimes(0);
      expect(component.activeFilters.at(0).get('id')?.value).toBe('companyId');
      expect(component.activeFilters.at(1).get('id')?.value).toBe('companyName');
      expect(component.activeFilters.length).toBe(2);
    });

    it('should transform date filters correctly including time options validation', () => {
      const mockDate = new Date('2026-05-15T08:00:00');
      const datePipe = TestBed.inject(DatePipe);

      component.timeOptions = ['00:00', '08:00', '17:00'];
      component.filters = {
        itemConfigurationLastProcessedDateTimeUtc: {
          startDate: mockDate,
          endDate: mockDate,
        },
      } as any;

      jest.spyOn(filterTypePipeStub, 'transform').mockReturnValue('date');
      jest.spyOn(datePipe, 'transform').mockImplementation((val, format) => {
        if (format === 'HH:mm') return '08:00';
        if (format === 'MMM dd, yyyy') return 'May 15, 2026';
        return '';
      });

      component.setFilters();

      const formValue = component.activeFilters.at(0).get('value')?.value;
      expect(formValue).toEqual({
        startDate: 'May 15, 2026',
        endDate: 'May 15, 2026',
        startTime: '08:00',
        endTime: '08:00',
      });
    });

    it('should handle the case where startTime is the first option (00:00) by setting it to null', () => {
      component.timeOptions = ['00:00', '08:00'];
      component.filters = { someDate: { startDate: new Date(), endDate: new Date() } } as any;

      jest.spyOn(filterTypePipeStub, 'transform').mockReturnValue('date');
      jest.spyOn(TestBed.inject(DatePipe), 'transform').mockReturnValue('00:00');

      component.setFilters();

      const formValue = component.activeFilters.at(0).get('value')?.value;
      expect(formValue.startTime).toBeNull();
    });

    it('should call addFilter if no filters remain after filtering out generalCompanyFilter', () => {
      const addFilterSpy = jest.spyOn(component, 'addFilter');
      component.filters = { generalCompanyFilter: 'some-value' } as any;

      component.setFilters();

      expect(component.activeFilters.length).toBe(1);
      expect(addFilterSpy).toHaveBeenCalled();
    });

    it('should set time to null if the transformed time is not present in timeOptions', () => {
      component.timeOptions = ['08:00', '09:00', '10:00'];
      component.filters = {
        itemConfigurationLastProcessedDateTimeUtc: {
          startDate: new Date(),
          endDate: new Date(),
        },
      } as any;

      jest.spyOn(filterTypePipeStub, 'transform').mockReturnValue('date');
      const datePipe = TestBed.inject(DatePipe);
      jest.spyOn(datePipe, 'transform').mockImplementation((val, format) => {
        if (format === 'HH:mm') return '17:00';
        return 'May 15, 2026';
      });

      component.setFilters();

      const firstFilterRow = component.activeFilters.at(0);
      expect(firstFilterRow).toBeDefined();

      const formValue = firstFilterRow.get('value')?.value;
      expect(formValue.startTime).toBeNull();
      expect(formValue.endTime).toBeNull();
    });
  });

  describe('onPanelCloseClicked', () => {
    it('should set isOpen to false', () => {
      component.isOpen = true;

      component.onPanelCloseClicked();

      expect(component.isOpen).toBe(false);
    });
  });

  describe('Filter Management', () => {
    it('should add a new empty filter row', () => {
      const initialCount = component.activeFilters.length;
      component.addFilter();
      expect(component.activeFilters.length).toBe(initialCount + 1);
      expect(component.activeFilters.at(initialCount).get('id')?.value).toBeNull();
    });

    it('should remove a filter row at specific index', () => {
      component.addFilter();
      component.removeFilter(0);
      expect(component.activeFilters.length).toBe(0);
    });

    [
      { filterValue: 'isIntegratedForPricing', filterType: 'boolean', expectedValue: true },
      {
        filterValue: 'itemConfigurationLastProcessedDateTimeUtc',
        filterType: 'date',
        expectedValue: { startDate: expect.any(String), endDate: expect.any(String), startTime: null, endTime: null },
      },
      { filterValue: 'companyName', filterType: 'unknown', expectedValue: null },
    ].forEach((filter) => {
      it(`should reset values correctly when the filter type is ${filter.filterType}`, () => {
        component.addFilter();
        component.activeFilters.at(0).patchValue({ id: filter.filterValue });
        component.resetValue(0);
        expect(component.activeFilters.at(0).get('value')?.value).toEqual(filter.expectedValue);
      });
    });
  });

  describe('Submission and Reset', () => {
    it('should close panel and call stateService on reset', () => {
      const filterSpy = jest.spyOn(TestBed.inject(StateService), 'filterIntegratedDistributors');
      component.isOpen = true;

      component.onResetClick();

      expect(component.isOpen).toBe(false);
      expect(filterSpy).toHaveBeenCalled();
      expect(component.activeFilters.length).toBe(1);
    });

    it('should construct filters and submit on onSubmitClick', () => {
      const filterSpy = jest.spyOn(TestBed.inject(StateService), 'filterIntegratedDistributors');

      component.activeFilters.clear();
      component.activeFilters.push(
        new FormBuilder().group({
          id: ['isActive'],
          value: [true],
        })
      );

      component.onSubmitClick();

      expect(component.isOpen).toBe(false);
      expect(filterSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          isActive: true,
        })
      );
    });

    it('should correctly format date filters and call stateService on onSubmitClick', () => {
      const filterSpy = jest.spyOn(stateServiceStub, 'filterIntegratedDistributors');
      const mockDateValue = {
        startDate: '2026-05-15T00:00:00',
        endDate: '2026-05-20T00:00:00',
        startTime: '08:00',
        endTime: '17:00',
      };
      const expectedFilterResult = {
        generalCompanyFilter: 'search-term',
        itemConfigurationLastProcessedDateTimeUtc: {
          startDate: new Date('2026-05-15T08:00:00'),
          endDate: new Date('2026-05-20T17:00:00'),
        },
      };

      component.isOpen = true;
      component.filters = { generalCompanyFilter: 'search-term' } as any;
      component.activeFilters.clear();
      component.activeFilters.push(
        new FormBuilder().group({
          id: ['itemConfigurationLastProcessedDateTimeUtc'],
          value: [mockDateValue],
        })
      );

      component.onSubmitClick();

      expect(component.isOpen).toBe(false);
      expect(filterSpy).toHaveBeenCalledWith(expect.objectContaining(expectedFilterResult));
    });

    it('should use default values for date filters when the dates are missing', () => {
      const filterSpy = jest.spyOn(stateServiceStub, 'filterIntegratedDistributors');
      const mockDateValue = {
        startDate: null,
        endDate: null,
        startTime: null,
        endTime: null,
      };
      const expectedFilterResult = {
        generalCompanyFilter: 'search-term',
        itemConfigurationLastProcessedDateTimeUtc: {
          startDate: new Date(`${new Date().toLocaleDateString('en-CA').split('T')[0]}T00:00:00`),
          endDate: new Date(`${new Date().toLocaleDateString('en-CA').split('T')[0]}T23:59:00`),
        },
      };

      component.isOpen = true;
      component.filters = { generalCompanyFilter: 'search-term' } as any;
      component.activeFilters.clear();
      component.activeFilters.push(
        new FormBuilder().group({
          id: ['itemConfigurationLastProcessedDateTimeUtc'],
          value: [mockDateValue],
        })
      );

      component.onSubmitClick();

      expect(component.isOpen).toBe(false);
      expect(filterSpy).toHaveBeenCalledWith(expect.objectContaining(expectedFilterResult));
    });
  });

  describe('dateRangeValidator', () => {
    it('should return error if start date is after end date', () => {
      const control = {
        value: {
          startDate: '2026-05-20',
          endDate: '2026-05-15',
          startTime: '10:00',
          endTime: '10:00',
        },
      };
      const validator = component.dateRangeValidator();
      const result = validator(control as any);
      expect(result).toEqual({ timeIntervalInvalid: true });
    });

    it('should return the current date if the dates are missing', () => {
      const control = {
        value: {
          startDate: null,
          endDate: null,
          startTime: null,
          endTime: null,
        },
      };
      const validator = component.dateRangeValidator();
      const result = validator(control as any);
      expect(result).toEqual(null);
    });

    it('should return null if date range is valid', () => {
      const control = {
        value: {
          startDate: '2026-05-15',
          endDate: '2026-05-20',
        },
      };
      const validator = component.dateRangeValidator();
      expect(validator(control as any)).toBeNull();
    });
  });

  describe('ngOnDestroy', () => {
    it('should clean up subscriptions', () => {
      const nextSpy = jest.spyOn((component as any).unsubscribe$, 'next');
      const completeSpy = jest.spyOn((component as any).unsubscribe$, 'complete');

      component.ngOnDestroy();

      expect(nextSpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });
});
