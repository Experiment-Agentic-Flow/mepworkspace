import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterItemComponent } from './filter-item.component';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import {
  DEFAULT_FILTER_VALUE,
  FILTER_DATA_ADAPTED_MOCK,
  FILTER_INITIAL_STATE,
} from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';

describe('FilterItemComponent', () => {
  let component: FilterItemComponent;
  let fixture: ComponentFixture<FilterItemComponent>;
  let mockSearchFacade: Partial<Vendorweb3dSearchFacade>;
  let mockQueryParamsService: Partial<QueryParamsService>;
  let mockSearchControlService: Partial<SearchControlService>;

  beforeEach(async () => {
    mockSearchFacade = {
      filtersState$: of(FILTER_INITIAL_STATE),
    };

    mockQueryParamsService = {
      setFilterQuery: jest.fn(),
    };

    mockSearchControlService = {
      setIgnoreToggle: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [FilterItemComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade },
        { provide: QueryParamsService, useValue: mockQueryParamsService },
        { provide: SearchControlService, useValue: mockSearchControlService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterItemComponent);
    component = fixture.componentInstance;
    component.filters = FILTER_DATA_ADAPTED_MOCK[0].data;
    component.activeValue = FILTER_DATA_ADAPTED_MOCK[0].data[0].key;
    mockSearchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should set isExpanded to true and clear activeValue on open', () => {
    component.activeValue = 'some-key';
    component.previousValue = null;

    component.onOpened();

    expect(component.isExpanded).toBeTruthy();
    expect(component.previousValue).toBe('some-key');
    expect(component.activeValue).toBeNull();
  });

  it('should set isExpanded to false and restore previousValue on close', () => {
    component.previousValue = 'previous-key';
    component.activeValue = null;

    component.onClosed();

    expect(component.isExpanded).toBeFalsy();
    expect(component.activeValue).toBe('previous-key');
  });

  it('should set activeValue to DEFAULT_FILTER_VALUE if previousValue is null on close', () => {
    component.previousValue = null;
    component.activeValue = null;

    component.onClosed();

    expect(component.activeValue).toBe(DEFAULT_FILTER_VALUE);
  });

  it('should set proper active value filter', () => {
    component.filterType = 'categories';
    const filterState = { ...FILTER_INITIAL_STATE, categories: 'Category1' };
    mockSearchFacade.filtersState$ = of(filterState);
    component.ngOnInit();
    expect(component.activeValue).toBe('Category1');
  });

  it('should set proper default filter', () => {
    const filterState = { ...FILTER_INITIAL_STATE };
    mockSearchFacade.filtersState$ = of(filterState);
    component.ngOnInit();
    expect(component.activeValue).toBe(DEFAULT_FILTER_VALUE);
  });

  it('should handle value change correctly when value is new', () => {
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: 'newValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.activeValue = 'oldValue';
    component.isManufProductLineActive = false;

    component.onValueChanged(mockEvent);

    expect(mockEvent.event.stopPropagation).toHaveBeenCalled();
    expect(mockQueryParamsService.setFilterQuery).toHaveBeenCalledWith(component.filterType, 'newValue');
  });

  it('should handle value change when event is null and isManufProductLineActive is true', () => {
    component.isManufProductLineActive = true;
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: 'existingValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.activeValue = 'existingValue';

    component.onValueChanged(mockEvent);

    expect(mockEvent.event.stopPropagation).not.toHaveBeenCalled();
    expect(mockQueryParamsService.setFilterQuery).not.toHaveBeenCalled();
  });

  it('should still update if value is DEFAULT_FILTER_VALUE even if same as activeValue', () => {
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: DEFAULT_FILTER_VALUE,
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.activeValue = DEFAULT_FILTER_VALUE;
    component.isManufProductLineActive = false;

    component.onValueChanged(mockEvent);

    expect(mockEvent.event.stopPropagation).toHaveBeenCalled();
    expect(mockQueryParamsService.setFilterQuery).toHaveBeenCalledWith(component.filterType, null);
  });

  it('should not call stopPropagation or update if event is missing and isPathActive is true', () => {
    const mockEvent = {
      event: null,
      value: 'newValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.activeValue = 'oldValue';
    component.isManufProductLineActive = true;

    component.onValueChanged(mockEvent);

    expect(mockQueryParamsService.setFilterQuery).not.toHaveBeenCalled();
  });

  it('should reset activeValue to DEFAULT_FILTER_VALUE and prevent event propagation', () => {
    const mockEvent = {
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    } as unknown as MouseEvent;

    component.clearFilterSelection(mockEvent);

    expect(mockEvent.preventDefault).toHaveBeenCalledTimes(1);
    expect(mockEvent.stopPropagation).toHaveBeenCalledTimes(1);
    expect(component.activeValue).toBe(DEFAULT_FILTER_VALUE);
  });

  it('should return the value when item is valid', () => {
    const result = component.getDisplayExpr({
      key: '1',
      field: 'Valves',
      value: 'Manufacturers: Valves',
    });

    expect(result).toBe('Manufacturers: Valves');
  });

  it('should return undefined when item is null', () => {
    const result = component.getDisplayExpr(null);
    expect(result).toBeUndefined();
  });

  it('should blur the search input only if event is present (user interaction)', () => {
    jest.useFakeTimers();
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: 'newValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;
    const blurSpy = jest.fn();
    const mockInput = { blur: blurSpy };
    const mockElement = { querySelector: jest.fn().mockReturnValue(mockInput) };
    component.selectBox = { element: { nativeElement: mockElement } };
    component.activeValue = 'oldValue';
    component.isManufProductLineActive = false;

    component.onValueChanged(mockEvent);

    jest.runAllTimers();

    expect(mockElement.querySelector).toHaveBeenCalledWith('input.dx-texteditor-input');
    expect(blurSpy).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('should not throw if input is not found and event is present', () => {
    jest.useFakeTimers();
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: 'newValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;
    const mockElement = { querySelector: jest.fn().mockReturnValue(null) };
    component.selectBox = { element: { nativeElement: mockElement } };
    component.activeValue = 'oldValue';
    component.isManufProductLineActive = false;

    expect(() => component.onValueChanged(mockEvent)).not.toThrow();

    jest.runAllTimers();

    expect(mockElement.querySelector).toHaveBeenCalledWith('input.dx-texteditor-input');
    jest.useRealTimers();
  });

  it('should set noDataText with the user input value', () => {
    const mockEvent = {
      event: { target: { value: 'test123' } },
    };
    component.onSearch(mockEvent as unknown as { event: Event });
    expect(component.noDataText).toBe('No results found for test123');
  });

  it('should set noDataText to default when input is empty', () => {
    const mockEvent = {
      event: { target: { value: '' } },
    };
    component.onSearch(mockEvent as unknown as { event: Event });
    expect(component.noDataText).toBe('No results found');
  });

  it('should revert to previous value if filter is opened and closed without selection (click outside or esc)', () => {
    component.activeValue = 'val1';
    component.previousValue = 'val1';
    component.valueChangedWhileOpen = false;

    component.onClosed();
    expect(component.activeValue).toBe('val1');
  });

  it('should not revert to previous value if value was changed while open', () => {
    component.activeValue = 'val2';
    component.previousValue = 'val1';
    component.valueChangedWhileOpen = true;

    component.onClosed();
    expect(component.activeValue).toBe('val2');
  });
});
