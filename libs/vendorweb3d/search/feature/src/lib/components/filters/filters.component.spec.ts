import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersComponent } from './filters.component';
import { DxSelectBoxModule, DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { FiltersType, FILTER_INITIAL_STATE, manufacturerFilters } from '@hcworkspace/vendorweb3d/search/model';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let mockSearchFacade: Partial<Vendorweb3dSearchFacade>;

  beforeEach(async () => {
    mockSearchFacade = {
      filters$: of(FILTER_INITIAL_STATE),
      setFilters: jest.fn(),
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

  it('should initialize filters on ngOnInit', () => {
    component.ngOnInit();
    expect(component.filters).toEqual(FILTER_INITIAL_STATE);
  });

  it('should call setFilters with modified filters on value change', () => {
    const event = { value: 1 } as DxSelectBoxTypes.ValueChangedEvent;
    const type = 'manufacturer';
    const expectedFilters: FiltersType = {
      ...FILTER_INITIAL_STATE,
      manufacturer: manufacturerFilters[0],
    };
    component.onValueChanged(event, type);
    expect(mockSearchFacade.setFilters).toHaveBeenCalledWith(expectedFilters);
  });

  it('should call setFilters with initial state on clearFilters', () => {
    component.clearFilters();
    expect(mockSearchFacade.setFilters).toHaveBeenCalledWith(FILTER_INITIAL_STATE);
  });

  it('should find the correct filter object and data on value change', () => {
    const event = { value: 2 } as DxSelectBoxTypes.ValueChangedEvent;
    const type = 'manufacturer';
    const filterObject = component.filtersData.find((filter) => filter.type === type);
    const selectedData = filterObject ? filterObject.data[event.value - 1] : null;
    component.onValueChanged(event, type);
    expect(selectedData).toEqual(manufacturerFilters[1]);
  });

  it('should not call setFilters if selectedData is null', () => {
    component.filtersData = [{ type: 'fitting-mock', data: manufacturerFilters }];
    const event = { value: 999 } as DxSelectBoxTypes.ValueChangedEvent;
    const type = 'fitting';
    component.onValueChanged(event, type);
    expect(mockSearchFacade.setFilters).not.toHaveBeenCalled();
  });

  ///////
  it('should calculate container width correctly', () => {
    component.columns = 3;
    component.itemWidth = 100;
    component.margin = 10;
    component.calculateContainerWidth();
    expect(component.containerWidth).toBe(320); // 3 * 100 + 10 * (3 - 1)
  });

  it('should call calculateContainerWidth on ngOnChanges when columns change', () => {
    jest.spyOn(component, 'calculateContainerWidth');
    const changes: SimpleChanges = {
      columns: {
        currentValue: 4,
        previousValue: 3,
        firstChange: false,
        isFirstChange: () => false,
      },
    };
    component.ngOnChanges(changes);
    expect(component.calculateContainerWidth).toHaveBeenCalled();
  });

  it('should not call calculateContainerWidth on ngOnChanges when columns do not change', () => {
    jest.spyOn(component, 'calculateContainerWidth');
    const changes: SimpleChanges = {
      itemWidth: {
        currentValue: 120,
        previousValue: 100,
        firstChange: false,
        isFirstChange: () => false,
      },
    };
    component.ngOnChanges(changes);
    expect(component.calculateContainerWidth).not.toHaveBeenCalled();
  });
});
