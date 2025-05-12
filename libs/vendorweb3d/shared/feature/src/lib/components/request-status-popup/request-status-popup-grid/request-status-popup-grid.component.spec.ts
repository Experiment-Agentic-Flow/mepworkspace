import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestStatusPopupGridComponent } from './request-status-popup-grid.component';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/date_range_box';

describe('RequestStatusPopupGridComponent', () => {
  let component: RequestStatusPopupGridComponent;
  let fixture: ComponentFixture<RequestStatusPopupGridComponent>;

  const mockDataGridInstance = {
    clearFilter: jest.fn(),
    getCombinedFilter: jest.fn(),
    filter: jest.fn(),
    totalCount: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestStatusPopupGridComponent],
      imports: [DxDataGridModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestStatusPopupGridComponent);
    component = fixture.componentInstance;

    component.dataGrid = {
      instance: mockDataGridInstance as any,
    } as DxDataGridComponent;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should clear filters and apply status in ngOnChanges when status is not "All"', () => {
    component.selectedStatus = 'Completed';

    component.ngOnChanges({
      selectedStatus: new SimpleChange(null, 'Completed', false),
    });

    expect(mockDataGridInstance.clearFilter).toHaveBeenCalled();
    expect(mockDataGridInstance.getCombinedFilter).toHaveBeenCalled();
    expect(mockDataGridInstance.filter).toHaveBeenCalledWith([['status', '=', 'Completed']]);
  });

  it('should not apply status filter if selectedStatus is "All"', () => {
    component.selectedStatus = 'All';

    component.ngOnChanges({
      selectedStatus: new SimpleChange(null, 'All', false),
    });

    expect(mockDataGridInstance.clearFilter).toHaveBeenCalled();
    expect(mockDataGridInstance.getCombinedFilter).toHaveBeenCalled();
    expect(mockDataGridInstance.filter).not.toHaveBeenCalled();
  });

  it('should clear search filter in clearSearchPanel()', () => {
    component.clearSearchPanel();
    expect(mockDataGridInstance.clearFilter).toHaveBeenCalledWith('search');
  });

  it('should apply date range filter if start and end provided', () => {
    const start = new Date('2024-01-01');
    const end = new Date('2024-01-31');
    const startDate = start.setHours(0, 0, 0, 0);
    const endDate = end.setHours(23, 59, 59, 999);
    const event = { value: [start, end] } as ValueChangedEvent;

    component.dateChanged(event);
    expect(mockDataGridInstance.filter).toHaveBeenCalledWith([
      ['submissionDate', '>=', startDate],
      'and',
      ['submissionDate', '<=', endDate],
    ]);
  });

  it('should clear date filter if start or end is missing', () => {
    const event = { value: [null, null] } as ValueChangedEvent;
    component.dateChanged(event);
    expect(mockDataGridInstance.clearFilter).toHaveBeenCalled();
  });

  it('should set visibleCount from onContentReady()', () => {
    mockDataGridInstance.totalCount.mockReturnValue(7);

    const mockEvent = {
      component: {
        totalCount: mockDataGridInstance.totalCount,
      },
    };

    component.onContentReady(mockEvent as any);
    expect(component.visibleCount).toBe(7);
  });
});
