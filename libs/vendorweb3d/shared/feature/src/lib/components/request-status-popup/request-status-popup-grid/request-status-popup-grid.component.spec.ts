import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestStatusPopupGridComponent } from './request-status-popup-grid.component';
import { DxDataGridComponent, DxDataGridModule, DxDateRangeBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/date_range_box';

describe('RequestStatusPopupGridComponent', () => {
  let component: RequestStatusPopupGridComponent;
  let fixture: ComponentFixture<RequestStatusPopupGridComponent>;

  const mockDataGridInstance = {
    clearFilter: jest.fn(),
    filter: jest.fn(),
    totalCount: jest.fn(),
  };

  const mockDateRangeBoxInstance = {
    reset: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestStatusPopupGridComponent],
      imports: [DxDataGridModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestStatusPopupGridComponent);
    component = fixture.componentInstance;

    component.dataGrid = { instance: mockDataGridInstance as any } as DxDataGridComponent;
    component.dateRangeBox = { instance: mockDateRangeBoxInstance as any } as DxDateRangeBoxComponent;
    component.selectedStatus = 'All';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should clear filters and apply status in ngOnChanges when status is not "All"', () => {
    component.selectedStatus = 'Complete';

    component.ngOnChanges({
      selectedStatus: new SimpleChange(null, 'Complete', false),
    });

    expect(mockDataGridInstance.clearFilter).toHaveBeenCalled();
    expect(mockDateRangeBoxInstance.reset).toHaveBeenCalled();
    expect(mockDataGridInstance.filter).toHaveBeenCalledWith([['status', '=', 'Complete']]);
  });

  it('should not apply status filter if selectedStatus is "All"', () => {
    component.selectedStatus = 'All';

    component.ngOnChanges({
      selectedStatus: new SimpleChange(null, 'All', false),
    });

    expect(mockDataGridInstance.clearFilter).toHaveBeenCalled();
    expect(mockDateRangeBoxInstance.reset).toHaveBeenCalled();
    expect(mockDataGridInstance.filter).not.toHaveBeenCalled();
  });

  it('should clear search filter in clearSearchPanel()', () => {
    component.clearSearchPanel();
    expect(mockDataGridInstance.clearFilter).toHaveBeenCalledWith('search');
  });

  it('should apply date range filter if start and end provided - status different than All', () => {
    component.selectedStatus = 'Complete';

    const start = new Date('2024-01-01');
    const end = new Date('2024-01-31');
    const startDate = new Date(start);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999);
    const event = { value: [start, end] } as ValueChangedEvent;

    component.dateChanged(event);

    expect(mockDataGridInstance.filter).toHaveBeenCalledWith([
      ['submissionDate', '>=', startDate],
      'and',
      ['submissionDate', '<=', endDate],
      ['status', '=', component.selectedStatus],
    ]);
  });

  it('should apply date range filter if start and end provided - status All', () => {
    component.selectedStatus = 'All';

    const start = new Date('2024-01-01');
    const end = new Date('2024-01-31');
    const startDate = new Date(start);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999);
    const event = { value: [start, end] } as ValueChangedEvent;

    component.dateChanged(event);

    expect(mockDataGridInstance.filter).toHaveBeenCalledWith([
      ['submissionDate', '>=', startDate],
      'and',
      ['submissionDate', '<=', endDate],
    ]);
  });

  it('should clear date filter if start or end is missing', () => {
    component.selectedStatus = 'Complete';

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

  it('should evaluate issue type filter as a string', () => {
    const issueTypeCellValue = component.calculateIssueTypeCellValue({
      issueTypes: ['IssueType1', 'IssueType2', 'IssueType3'],
      description: '',
      id: 0,
      manufacturer: '',
      status: '',
      submissionDate: undefined,
      userEmail: '',
    });

    expect(issueTypeCellValue).toBe('IssueType1,IssueType2,IssueType3');
  });

  it('should define issue type filters', () => {
    const mockFilter = [
      { value: [component.calculateIssueTypeCellValue, '=', ''], text: '(Blank)' },
      {
        value: [component.calculateIssueTypeCellValue, 'contains', 'NewCatalogUpdated'],
        text: 'New Catalog Updated',
      },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'IncorrectSizing'], text: 'Incorrect Sizing' },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'IncorrectFitmen'], text: 'Incorrect Fitmen' },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'DataInaccurate'], text: 'Data Inaccurate' },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'MissingSizes'], text: 'Missing Sizes' },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'Incompatible'], text: 'Incompatible' },
      { value: [component.calculateIssueTypeCellValue, 'contains', 'Other'], text: 'Other' },
    ];
    const filters = component.getIssueTypeFilters();

    expect(filters).toStrictEqual(mockFilter);
  });

  describe('formatStatusText', () => {
    it('should format a single word with uppercase letters correctly', () => {
      const result = component.formatStatusText('Complete');
      expect(result).toBe('Complete');
    });

    it('should add spaces before uppercase letters in a PascalCase string', () => {
      const result = component.formatStatusText('UnderReview');
      expect(result).toBe('Under Review');
    });

    it('should trim spaces at the start and end of the formatted string', () => {
      const result = component.formatStatusText('  UnderReview  ');
      expect(result).toBe('Under Review');
    });
  });

  describe('customFilterExpression', () => {
    const testCases = [
      { input: '', expected: null },
      { input: 'Incorrect Fitmen', expected: ['issueTypes', 'contains', 'incorrectfitmen'] },
      { input: 'incorrect fitmen ', expected: ['issueTypes', 'contains', 'incorrectfitmen'] },
      { input: 'data Inaccurate', expected: ['issueTypes', 'contains', 'datainaccurate'] },
    ];

    testCases.forEach(({ input, expected }) => {
      it(`should return ${expected} for input "${input}"`, () => {
        const result = component.customFilterExpression(input);
        expect(result).toEqual(expected);
      });
    });
  });

  describe('onTruncationChange', () => {
    it('should update manufacturerToolTips when type is "manufacturer"', () => {
      component.addToTooltipMaps(true, 1, 'manufacturer');
      expect(component.manufacturerToolTips.get(1)).toBe(true);

      component.addToTooltipMaps(false, 1, 'manufacturer');
      expect(component.manufacturerToolTips.get(1)).toBe(false);
    });

    it('should update userEmailToolTips when type is "userEmail"', () => {
      component.addToTooltipMaps(true, 2, 'userEmail');
      expect(component.userEmailToolTips.get(2)).toBe(true);

      component.addToTooltipMaps(false, 2, 'userEmail');
      expect(component.userEmailToolTips.get(2)).toBe(false);
    });

    it('should update descriptionTooltip when type is "description"', () => {
      component.addToTooltipMaps(true, 3, 'description');
      expect(component.descriptionTooltips.get(3)).toBe(true);

      component.addToTooltipMaps(false, 3, 'description');
      expect(component.descriptionTooltips.get(3)).toBe(false);
    });
  });

  describe('isTooltipVisible', () => {
    it('should return the correct visibility for manufacturerToolTips', () => {
      component.manufacturerToolTips.set(1, true);
      expect(component.isTooltipVisible(1, 'manufacturer')).toBe(true);

      component.manufacturerToolTips.set(1, false);
      expect(component.isTooltipVisible(1, 'manufacturer')).toBe(false);
    });

    it('should return the correct visibility for userEmailToolTips', () => {
      component.userEmailToolTips.set(2, true);
      expect(component.isTooltipVisible(2, 'userEmail')).toBe(true);

      component.userEmailToolTips.set(2, false);
      expect(component.isTooltipVisible(2, 'userEmail')).toBe(false);
    });

    it('should return the correct visibility for descriptionTooltips', () => {
      component.descriptionTooltips.set(3, true);
      expect(component.isTooltipVisible(3, 'description')).toBe(true);

      component.descriptionTooltips.set(3, false);
      expect(component.isTooltipVisible(3, 'description')).toBe(false);
    });
  });
});
