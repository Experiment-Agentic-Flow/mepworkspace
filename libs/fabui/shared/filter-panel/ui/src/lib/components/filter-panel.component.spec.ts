import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FilterPanelConfig } from './filter-panel.models';
import { FilterPanelComponent } from './filter-panel.component';

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  const createConfig = (): FilterPanelConfig => ({
    sections: [
      {
        id: 'status',
        title: 'Status',
        options: [
          { value: 'active', label: 'Active', count: 1 },
          { value: 'pending', label: 'Pending', count: 2 },
        ],
        selectedValues: [],
      },
      {
        id: 'priority',
        title: 'Priority',
        sectionType: 'chips',
        options: [{ value: 'high', label: 'High', count: 1 }],
        selectedValues: [],
      },
      {
        id: 'dueDate',
        title: 'Due Date',
        sectionType: 'date',
        options: [],
        selectedValues: [],
      },
      {
        id: 'hidden',
        title: 'Hidden',
        options: [{ value: 'x', label: 'X', count: 1 }],
        selectedValues: [],
        visible: false,
      },
    ],
    showActiveFiltersBar: true,
    showMainSearch: true,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FilterPanelComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('config', createConfig());

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits search term changes', () => {
    const emitSpy = jest.spyOn(component.searchTermChange, 'emit');
    component.onSearchTermChanged('status');
    expect(emitSpy).toHaveBeenCalledWith('status');
  });

  it('syncs local search term from input signal', () => {
    fixture.componentRef.setInput('searchTerm', 'from-parent');
    fixture.detectChanges();

    expect(component.localSearchTerm()).toBe('from-parent');
  });

  it('returns only visible sections when search is empty', () => {
    component.onSearchTermChanged('   ');

    const ids = component.visibleSections().map((section) => section.id);
    expect(ids).toEqual(['status', 'priority', 'dueDate']);
  });

  it('returns all visible sections when main search is disabled', () => {
    fixture.componentRef.setInput('config', {
      ...createConfig(),
      showMainSearch: false,
    });
    fixture.detectChanges();

    component.onSearchTermChanged('will-be-ignored');
    const ids = component.visibleSections().map((section) => section.id);
    expect(ids).toEqual(['status', 'priority', 'dueDate']);
  });

  it('filters by section title match when searching', () => {
    component.onSearchTermChanged('priority');

    const ids = component.visibleSections().map((section) => section.id);
    expect(ids).toEqual(['priority']);
  });

  it('filters by option label and value for option sections', () => {
    component.onSearchTermChanged('pend');
    expect(component.visibleSections().map((section) => section.id)).toEqual(['status']);

    component.onSearchTermChanged('high');
    expect(component.visibleSections().map((section) => section.id)).toEqual(['priority']);
  });

  it('does not match date section options when title does not match', () => {
    component.onSearchTermChanged('2026');

    const ids = component.visibleSections().map((section) => section.id);
    expect(ids).toEqual([]);
  });

  it('exposes renderedSections as visibleSections', () => {
    component.onSearchTermChanged('status');

    expect(component.renderedSections()).toEqual(component.visibleSections());
  });

  it('emits selection, select-all, range, and date events', () => {
    const filterChangedSpy = jest.spyOn(component.filterChanged, 'emit');
    const selectAllSpy = jest.spyOn(component.selectAllChanged, 'emit');
    const rangeChangedSpy = jest.spyOn(component.rangeChanged, 'emit');
    const dateChangedSpy = jest.spyOn(component.dateChanged, 'emit');

    component.onSelectionChanged('status', { value: 'active', selected: true });
    component.onSelectAll('status', true);
    component.onRangeChanged('length', { minValue: 5, maxValue: 10 });
    component.onRangeCleared('length');
    component.onDateChanged('dueDate', { dateFrom: '2026-01-01', dateTo: '2026-02-01' });
    component.onDateCleared('dueDate');

    expect(filterChangedSpy).toHaveBeenCalledWith({
      sectionId: 'status',
      value: 'active',
      selected: true,
    });
    expect(selectAllSpy).toHaveBeenCalledWith({
      sectionId: 'status',
      selectAll: true,
    });
    expect(rangeChangedSpy).toHaveBeenNthCalledWith(1, {
      sectionId: 'length',
      minValue: 5,
      maxValue: 10,
    });
    expect(rangeChangedSpy).toHaveBeenNthCalledWith(2, {
      sectionId: 'length',
      minValue: null,
      maxValue: null,
    });
    expect(dateChangedSpy).toHaveBeenNthCalledWith(1, {
      sectionId: 'dueDate',
      dateFrom: '2026-01-01',
      dateTo: '2026-02-01',
    });
    expect(dateChangedSpy).toHaveBeenNthCalledWith(2, {
      sectionId: 'dueDate',
      dateFrom: null,
      dateTo: null,
    });
  });
});
