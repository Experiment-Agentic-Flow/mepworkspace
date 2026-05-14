import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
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
        provideZoneChangeDetection()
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

    component.onClosed();
    expect(component.activeValue).toBe('val1');
  });

  it('should not revert to previous value if value was changed while open', () => {
    component.activeValue = 'val2';
    component.previousValue = 'val1';

    component.onClosed();
    expect(component.activeValue).toBe('val2');
  });

  it('should clear noDataText and DevExtreme search value on close', () => {
    jest.useFakeTimers();
    const optionSpy = jest.fn();
    const mockElement = { querySelector: jest.fn().mockReturnValue(null), click: jest.fn() };
    component.selectBox = { instance: { option: optionSpy }, element: { nativeElement: mockElement } };
    component.noDataText = 'No results found for test';
    component.previousValue = 'previous-key';
    component.activeValue = null;

    component.onClosed();
    jest.runAllTimers();

    expect(optionSpy).toHaveBeenCalledWith('searchValue', '');
    expect(optionSpy).toHaveBeenCalledWith('dataSource', component.filters);
    expect(component.noDataText).toBe('');
    expect(component.activeValue).toBe('previous-key');
    jest.useRealTimers();
  });

  it('should reset dataSource on close, allowing dropdown to open on first click', () => {
    jest.useFakeTimers();
    const optionSpy = jest.fn();
    component.selectBox = {
      instance: { option: optionSpy }
    };
    component.filters = [{ key: '1', field: 'A', value: 'A' }];
    component.activeValue = null;
    component.previousValue = '1';

    component.onClosed();
    jest.runAllTimers();

    expect(optionSpy).toHaveBeenCalledWith('searchValue', '');
    expect(optionSpy).toHaveBeenCalledWith('dataSource', component.filters);
    expect(component.noDataText).toBe('');
    expect(component.activeValue).toBe('1');
    jest.useRealTimers();
  });

  it('displayExprFn should return item.value if item is present', () => {
    const item = { key: '1', field: 'A', value: 'Test Value' };
    expect(component.displayExprFn(item)).toBe('Test Value');
  });

  it('displayExprFn should return fallback value if previousValue matches a filter', () => {
    component.filters = [
      { key: '1', field: 'A', value: 'Test Value' },
      { key: '2', field: 'B', value: 'Other Value' }
    ];
    component.previousValue = '2';
    expect(component.displayExprFn(null)).toBe('Other Value');
  });

  it('displayExprFn should return previousValue if no filter matches', () => {
    component.filters = [
      { key: '1', field: 'A', value: 'Test Value' }
    ];
    component.previousValue = 'notfound';
    expect(component.displayExprFn(null)).toBe('notfound');
  });

  it('displayExprFn should return undefined if no item and no previousValue', () => {
    component.filters = [
      { key: '1', field: 'A', value: 'Test Value' }
    ];
    component.previousValue = undefined;
    expect(component.displayExprFn(null)).toBeUndefined();
  });

  it('onOpened should set width if element is present', () => {
    const mockElement = { offsetWidth: 123 };
    component.selectBox = { element: { nativeElement: mockElement } };
    component.activeValue = 'foo';
    component.width = undefined;
    component.isExpanded = false;
    component.previousValue = undefined;

    component.onOpened();

    expect(component.width).toBe(123);
    expect(component.isExpanded).toBe(true);
    expect(component.previousValue).toBe('foo');
    expect(component.activeValue).toBeNull();
  });

  it('onOpened should not throw and not set width if element is missing', () => {
    component.selectBox = { element: { nativeElement: undefined } };
    component.activeValue = 'bar';
    component.width = 42;
    component.isExpanded = false;
    component.previousValue = undefined;

    expect(() => component.onOpened()).not.toThrow();
    expect(component.width).toBe(42);
    expect(component.isExpanded).toBe(true);
    expect(component.previousValue).toBe('bar');
    expect(component.activeValue).toBeNull();
  });

   describe('selectedItemTooltip', () => {
    it('should return undefined when activeValue is null', () => {
      component.activeValue = null;
      component.filters = [
        { key: '1', field: 'Test Item', value: 'Category: Test Item' }
      ];

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return undefined when activeValue is undefined', () => {
      component.activeValue = undefined;
      component.filters = [
        { key: '1', field: 'Test Item', value: 'Category: Test Item' }
      ];

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return undefined when activeValue is DEFAULT_FILTER_VALUE', () => {
      component.activeValue = DEFAULT_FILTER_VALUE;
      component.filters = [
        { key: DEFAULT_FILTER_VALUE, field: 'All Categories', value: 'Category: All' },
        { key: '1', field: 'Test Item', value: 'Category: Test Item' }
      ];

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return the field value for a selected filter item', () => {
      component.activeValue = '1';
      component.filters = [
        { key: DEFAULT_FILTER_VALUE, field: 'All Categories', value: 'Category: All' },
        { key: '1', field: 'Test Item', value: 'Category: Test Item' },
        { key: '2', field: 'Another Item', value: 'Category: Another Item' }
      ];

      expect(component.selectedItemTooltip).toBe('Test Item');
    });

    it('should return the correct field for different selected items', () => {
      component.filters = [
        { key: DEFAULT_FILTER_VALUE, field: 'All Materials', value: 'Materials: All' },
        { key: 'copper', field: 'Copper', value: 'Materials: Copper' },
        { key: 'steel', field: 'Steel', value: 'Materials: Steel' }
      ];

      component.activeValue = 'copper';
      expect(component.selectedItemTooltip).toBe('Copper');

      component.activeValue = 'steel';
      expect(component.selectedItemTooltip).toBe('Steel');
    });

    it('should return undefined when activeValue does not match any filter', () => {
      component.activeValue = 'nonexistent';
      component.filters = [
        { key: '1', field: 'Test Item', value: 'Category: Test Item' }
      ];

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return undefined when filters is null', () => {
      component.activeValue = '1';
      component.filters = null;

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return undefined when filters is undefined', () => {
      component.activeValue = '1';
      component.filters = undefined;

      expect(component.selectedItemTooltip).toBeUndefined();
    });

    it('should return undefined when filters is empty array', () => {
      component.activeValue = '1';
      component.filters = [];

      expect(component.selectedItemTooltip).toBeUndefined();
    });
  });
});
