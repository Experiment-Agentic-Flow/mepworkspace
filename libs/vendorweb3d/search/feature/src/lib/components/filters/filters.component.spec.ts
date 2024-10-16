import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersComponent } from './filters.component';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import {
  FILTER_DATA_ADAPTED_MOCK,
  FILTER_INITIAL_STATE,
  FILTERS_DATA_MOCK,
} from '@hcworkspace/vendorweb3d/search/model';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let mockSearchFacade: Partial<Vendorweb3dSearchFacade>;

  beforeEach(async () => {
    mockSearchFacade = {
      filtersState$: of(FILTER_INITIAL_STATE),
      filtersData$: of(FILTERS_DATA_MOCK),
      setFiltersState: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [FiltersComponent],
      imports: [DxSelectBoxModule],
      providers: [{ provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade }],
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

  it('should subscribe to filters data on init', () => {
    component.ngOnInit();
    expect(component.filtersData).toEqual(FILTER_DATA_ADAPTED_MOCK);
  });

  it('should subscribe to filters state on init', () => {
    component.ngOnInit();
    expect(component.filtersState).toEqual(FILTER_INITIAL_STATE);
  });

  it('should update filters state on value change', () => {
    const selectedData = 'selectedData';
    jest.spyOn(component as any, 'getSelectedData').mockReturnValue(selectedData);
    component.onValueChanged({ value: 'value' } as any, 'categories');
    const expectedState = { ...FILTER_INITIAL_STATE, categories: selectedData };
    expect(mockSearchFacade.setFiltersState).toHaveBeenCalledWith(expectedState);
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
    expect(mockSearchFacade.setFiltersState).toHaveBeenCalledWith({ ...FILTER_INITIAL_STATE });
  });

  it('should unsubscribe on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
