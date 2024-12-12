import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersComponent } from './filters.component';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import {
  FERGUSON_FEATURED_LABEL,
  FILTER_DATA_ADAPTED_MOCK,
  FILTERS_DATA_MOCK,
} from '@hcworkspace/vendorweb3d/search/model';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QueryParamsService } from '@hcworkspace/vendorweb3d/shared/feature';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let mockSearchFacade: Partial<Vendorweb3dSearchFacade>;
  let mockActivatedRoute: any;
  let mockQueryParamsService: Partial<QueryParamsService>;

  beforeEach(async () => {
    mockSearchFacade = {
      filtersData$: of(FILTERS_DATA_MOCK),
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

  it('should calculate container width on changes', () => {
    component.columns = 3;
    component.itemWidth = 100;
    component.margin = 10;
    const changes: SimpleChanges = {
      columns: {
        currentValue: 3,
        previousValue: 2,
        firstChange: false,
        isFirstChange: () => false,
      },
    };
    component.ngOnChanges(changes);
    expect(component.containerWidth).toBe(320);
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
