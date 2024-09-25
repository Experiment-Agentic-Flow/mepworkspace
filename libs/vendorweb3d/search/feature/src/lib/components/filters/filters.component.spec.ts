import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersComponent } from './filters.component';
import { DxSelectBoxModule, DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import {
  FiltersType,
  FILTER_INITIAL_STATE,
  manufacturerFilters,
  fittingFilters,
} from '@hcworkspace/vendorweb3d/search/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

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
    const type = 'fitting';
    const expectedFilters: FiltersType = {
      ...FILTER_INITIAL_STATE,
      fitting: fittingFilters[0],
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
    component.filtersData = [{ type: 'fitting-mock', data: fittingFilters }];
    const event = { value: 999 } as DxSelectBoxTypes.ValueChangedEvent;
    const type = 'fitting';
    component.onValueChanged(event, type);
    expect(mockSearchFacade.setFilters).not.toHaveBeenCalled();
  });
});
