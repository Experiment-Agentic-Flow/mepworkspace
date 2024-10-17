import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterItemComponent } from './filter-item.component';
import { DxSelectBoxModule, DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import {
  DEFAULT_FILTER_VALUE,
  FILTER_DATA_ADAPTED_MOCK,
  FILTER_INITIAL_STATE,
} from '@hcworkspace/vendorweb3d/search/model';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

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
      imports: [MockModule(DxSelectBoxModule)],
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isExpanded to true on open', () => {
    component.onOpened();
    expect(component.isExpanded).toBeTruthy();
  });

  it('should set isExpanded to false on close', () => {
    component.onClosed();
    expect(component.isExpanded).toBeFalsy();
  });

  it('should handle value change correctly', () => {
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: 'newValue',
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.onValueChanged(mockEvent);

    expect(mockEvent.event.stopPropagation).toHaveBeenCalled();
    expect(mockSearchControlService.setIgnoreToggle).toHaveBeenCalledWith(false);
    expect(mockQueryParamsService.setFilterQuery).toHaveBeenCalledWith(component.filterType, 'newValue');
  });

  it('should handle value change to default filter value correctly', () => {
    const mockEvent = {
      event: { stopPropagation: jest.fn() },
      value: DEFAULT_FILTER_VALUE,
    } as unknown as DxSelectBoxTypes.ValueChangedEvent;

    component.onValueChanged(mockEvent);

    expect(mockEvent.event.stopPropagation).toHaveBeenCalled();
    expect(mockSearchControlService.setIgnoreToggle).toHaveBeenCalledWith(false);
    expect(mockQueryParamsService.setFilterQuery).toHaveBeenCalledWith(component.filterType, null);
  });
});
