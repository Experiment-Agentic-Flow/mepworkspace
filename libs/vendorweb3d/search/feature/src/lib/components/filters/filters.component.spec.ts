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
});
