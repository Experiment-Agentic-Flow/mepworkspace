import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersComponent } from './filters.component';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import {
  FERGUSON_FEATURED_LABEL,
  FILTER_DATA_ADAPTED_MOCK,
  Filters,
  FILTERS_TEST_DATA_MOCK,
} from '@hcworkspace/vendorweb3d/search/model';
import { ActivatedRoute } from '@angular/router';
import { QueryParamsService } from '@hcworkspace/vendorweb3d/shared/feature';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let mockSearchFacade: Partial<Vendorweb3dSearchFacade>;
  let mockActivatedRoute: { queryParams: Observable<{ showCategories: boolean } | { categories: string } | unknown> };
  let mockQueryParamsService: Partial<QueryParamsService>;

  beforeEach(async () => {
    mockSearchFacade = {
      filtersData$: of<Filters>(FILTERS_TEST_DATA_MOCK),
    };
    
    mockActivatedRoute = {
      queryParams: of({ showCategories: true }),
    };

    mockQueryParamsService = {
      setFilterQuery: jest.fn(),
      removeQueryParams: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [FiltersComponent],
      imports: [DxSelectBoxModule],
      providers: [
        { provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
        { provide: QueryParamsService, useValue: mockQueryParamsService },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show clear button if query params match filter data', () => {
    mockActivatedRoute.queryParams = of({ categories: 'Category1' });
    component.subscribeToQueryParams();
    expect(component.showClearBtn).toBeTruthy();
  });

  it('should not show clear button if query params do not match filter data', () => {
    mockActivatedRoute.queryParams = of({ type1: 'nonexistent' });
    component.subscribeToQueryParams();
    expect(component.showClearBtn).toBeFalsy();
  });

  it('should call setFilterQuery when fergusonFeatured is true', () => {
    component.switchFergusonFilter(true);
    expect(mockQueryParamsService.setFilterQuery).toHaveBeenCalledWith(FERGUSON_FEATURED_LABEL, true);
  });

  it('should call removeQueryParams when fergusonFeatured is false', () => {
    component.switchFergusonFilter(false);
    expect(mockQueryParamsService.removeQueryParams).toHaveBeenCalledWith([FERGUSON_FEATURED_LABEL]);
  });

  it('should subscribe to filters data on init', () => {
    component.ngOnInit();
    expect(component.filtersData).toEqual(FILTER_DATA_ADAPTED_MOCK);
  });

  it('should subscribe to filters data on init when there are saved invalid filters in query params', () => {
    mockSearchFacade.filtersData$ = of(null) as Observable<Filters>;
    mockActivatedRoute['snapshot'] = { queryParams: { manufacturers: 'testInvalidFilterValue' } };

    const spy = jest.spyOn(component, 'clearFilters');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });

  it('should getSelectedData return proper value', () => {
    const result = component.getSelectedData('categories', 'Category1');
    expect(result).toBe('Category1');
  });

  it('should getSelectedData return null', () => {
    const result = component.getSelectedData('categories2', 'value3');
    expect(result).toBeNull();
  });

  it('should clear filters', () => {
    component.clearFilters();
    expect(component.showClearBtn).toBeFalsy();
  });

  it('should show clear button', () => {
    component.clearFilters();
    expect(component.showClearBtn).toBeFalsy();
  });

   describe('formatCamelCaseToSpaces', () => {
    it('should format single word with first letter capitalized', () => {
      const result = component['formatCamelCaseToSpaces']('materials');
      expect(result).toBe('Materials');
    });

    it('should format camelCase with spaces between words', () => {
      const result = component['formatCamelCaseToSpaces']('alternateManufacturers');
      expect(result).toBe('Alternate Manufacturers');
    });

    it('should format multiple capital letters correctly', () => {
      const result = component['formatCamelCaseToSpaces']('installTypes');
      expect(result).toBe('Install Types');
    });

    it('should format productTypes correctly', () => {
      const result = component['formatCamelCaseToSpaces']('productTypes');
      expect(result).toBe('Product Types');
    });

    it('should format materialSchedule correctly', () => {
      const result = component['formatCamelCaseToSpaces']('materialSchedule');
      expect(result).toBe('Material Schedule');
    });

    it('should format pressureClass correctly', () => {
      const result = component['formatCamelCaseToSpaces']('pressureClass');
      expect(result).toBe('Pressure Class');
    });

    it('should handle already capitalized first letter', () => {
      const result = component['formatCamelCaseToSpaces']('Materials');
      expect(result).toBe('Materials');
    });

    it('should handle string that already has spaces (edge case)', () => {
      const result = component['formatCamelCaseToSpaces']('Material Schedule');
      expect(result).toBe('Material  Schedule');
    });

    it('should handle empty string', () => {
      const result = component['formatCamelCaseToSpaces']('');
      expect(result).toBe('');
    });

    it('should handle single letter', () => {
      const result = component['formatCamelCaseToSpaces']('a');
      expect(result).toBe('A');
    });

    it('should format consecutive capitals correctly', () => {
      const result = component['formatCamelCaseToSpaces']('XMLHttpRequest');
      expect(result).toBe('X M L Http Request');
    });
  });

  describe('createFilterData', () => {
    it('should use formatted camelCase key for filter labels', () => {
      const items = [
        { name: 'Item1', value: 'val1', count: 5 },
        { name: 'Item2', value: 'val2', count: 3 }
      ];

      const result = component['createFilterData']('alternateManufacturers', items);

      expect(result.type).toBe('alternateManufacturers');
      expect(result.data[0].value).toBe('Manufacturers: All');
      expect(result.data[0].field).toBe('All Manufacturers');
      expect(result.data[1].value).toBe('Manufacturers: Item1');
      expect(result.data[2].value).toBe('Manufacturers: Item2');
    });

    it('should use formatted key for installTypes', () => {
      const items = [
        { name: 'Type1', value: 'type1', count: 2 }
      ];

      const result = component['createFilterData']('installTypes', items);

      expect(result.data[0].value).toBe('Install Types: All');
      expect(result.data[1].value).toBe('Install Types: Type1');
    });

    it('should use formatted key for single word filter types', () => {
      const items = [
        { name: 'Material1', value: 'mat1', count: 1 }
      ];

      const result = component['createFilterData']('materials', items);

      expect(result.data[0].value).toBe('Materials: All');
      expect(result.data[1].value).toBe('Materials: Material1');
    });

    it('should hide manufacturers facet from adapted filters', () => {
      const result = component['filtersAdapter'](FILTERS_TEST_DATA_MOCK as Filters);

      expect(result.some((item) => item.type === 'manufacturers')).toBeFalsy();
      expect(result.some((item) => item.type === 'alternateManufacturers')).toBeTruthy();
    });
  });
});
