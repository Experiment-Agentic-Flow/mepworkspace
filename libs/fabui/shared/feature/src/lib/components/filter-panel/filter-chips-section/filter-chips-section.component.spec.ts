import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { FilterOption } from '../filter-panel.models';
import { FilterChipsSectionComponent } from './filter-chips-section.component';

describe('FilterChipsSectionComponent', () => {
  let component: FilterChipsSectionComponent;
  let fixture: ComponentFixture<FilterChipsSectionComponent>;

  const mockOptions: FilterOption[] = [
    { value: 'opt1', label: 'Option 1', count: 5 },
    { value: 'opt2', label: 'Option 2', count: 10 },
    { value: 'opt3', label: 'Option 3' },
    { value: 'opt4', label: 'Option 4', disabled: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FilterChipsSectionComponent,
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedComponents: {
                noneSelected: 'None selected',
                allSelected: 'All selected',
                lowerCase: {
                  of: 'of',
                  selected: 'selected',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'sharedComponents' }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterChipsSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should have default input values', () => {
      expect(component.title()).toBe('');
      expect(component.options()).toEqual([]);
      expect(component.selectedValues()).toEqual([]);
      expect(component.showSearch()).toBe(false);
      expect(component.expanded()).toBe(true);
      expect(component.mode()).toBe('multi');
      expect(component.allowDeselect()).toBe(true);
      expect(component.chipSize()).toBe('sm');
      expect(component.chipVariant()).toBe('outline');
    });

    it('should accept custom input values', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          FilterChipsSectionComponent,
          TranslocoModule,
          TranslocoTestingModule.forRoot({
            langs: {
              en: {
                sharedComponents: {
                  noneSelected: 'None selected',
                  allSelected: 'All selected',
                  lowerCase: {
                    of: 'of',
                    selected: 'selected',
                  },
                },
              },
            },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            },
          }),
        ],
        providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'sharedComponents' }, provideZoneChangeDetection()],
      });

      fixture = TestBed.createComponent(FilterChipsSectionComponent);
      component = fixture.componentInstance;

      // Set inputs using signals
      fixture.componentRef.setInput('title', 'Test Title');
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      fixture.componentRef.setInput('showSearch', true);
      fixture.componentRef.setInput('expanded', false);
      fixture.componentRef.setInput('mode', 'single');
      fixture.componentRef.setInput('allowDeselect', false);

      expect(component.title()).toBe('Test Title');
      expect(component.options()).toEqual(mockOptions);
      expect(component.selectedValues()).toEqual(['opt1']);
      expect(component.showSearch()).toBe(true);
      expect(component.expanded()).toBe(false);
      expect(component.mode()).toBe('single');
      expect(component.allowDeselect()).toBe(false);
    });
  });

  describe('Selection State', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.detectChanges();
    });

    it('should correctly identify selected items', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt3']);
      expect(component.isSelected('opt1')).toBe(true);
      expect(component.isSelected('opt3')).toBe(true);
      expect(component.isSelected('opt2')).toBe(false);
      expect(component.isSelected('opt4')).toBe(false);
    });

    it('should compute hasActiveFilter correctly', () => {
      fixture.componentRef.setInput('selectedValues', []);
      expect(component.hasActiveFilter()).toBe(false);

      fixture.componentRef.setInput('selectedValues', ['opt1']);
      expect(component.hasActiveFilter()).toBe(true);

      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2']);
      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should compute noneSelected correctly', () => {
      fixture.componentRef.setInput('selectedValues', []);
      expect(component.noneSelected()).toBe(true);

      fixture.componentRef.setInput('selectedValues', ['opt1']);
      expect(component.noneSelected()).toBe(false);
    });

    it('should compute allSelected correctly', () => {
      fixture.componentRef.setInput('selectedValues', []);
      expect(component.allSelected()).toBe(false);

      // With 4 options total, selecting 3 is not "all"
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3']);
      expect(component.allSelected()).toBe(false);

      // Selecting all 4 is "all"
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3', 'opt4']);
      expect(component.allSelected()).toBe(true);

      fixture.componentRef.setInput('selectedValues', ['opt1']);
      expect(component.allSelected()).toBe(false);
    });

    it('should compute someSelected correctly', () => {
      fixture.componentRef.setInput('selectedValues', []);
      expect(component.someSelected()).toBe(false);

      fixture.componentRef.setInput('selectedValues', ['opt1']);
      expect(component.someSelected()).toBe(true);

      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2']);
      expect(component.someSelected()).toBe(true);

      // When all non-disabled options (3 out of 4) are selected
      // someSelected should be true because not all 4 are selected (opt4 is not)
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3']);
      expect(component.someSelected()).toBe(true);

      // All 4 options selected
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3', 'opt4']);
      expect(component.someSelected()).toBe(false); // This is "all" not "some"
    });

    it('should compute allSelected as false when all non-disabled options but not all options selected', () => {
      // With 4 total options (including disabled opt4)
      // Even if we select only the 3 non-disabled ones, allSelected is false because opt4 exists
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3']);
      expect(component.allSelected()).toBe(false); // opt4 is not selected even though it's disabled

      // Only when ALL 4 options are selected (including disabled) is allSelected true
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3', 'opt4']);
      expect(component.allSelected()).toBe(true);
    });
  });

  describe('Search Functionality', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('showSearch', true);
      fixture.detectChanges();
    });

    it('should return all options when search term is empty', () => {
      component.onSearchChange('');
      expect(component.filteredOptions()).toEqual(mockOptions);
    });

    it('should filter options by label', () => {
      component.onSearchChange('Option 1');
      const filtered = component.filteredOptions();
      expect(filtered.length).toBe(1);
      expect(filtered[0].value).toBe('opt1');
    });

    it('should filter options by value', () => {
      component.onSearchChange('opt2');
      const filtered = component.filteredOptions();
      expect(filtered.length).toBe(1);
      expect(filtered[0].value).toBe('opt2');
    });

    it('should be case-insensitive', () => {
      component.onSearchChange('option 3');
      const filtered = component.filteredOptions();
      expect(filtered.length).toBe(1);
      expect(filtered[0].value).toBe('opt3');

      component.onSearchChange('OPT1');
      expect(component.filteredOptions().length).toBe(1);
    });

    it('should trim whitespace from search term', () => {
      component.onSearchChange('   opt1   ');
      expect(component.filteredOptions().length).toBe(1);
    });

    it('should match partial text', () => {
      component.onSearchChange('tion');
      expect(component.filteredOptions().length).toBe(4); // All options have "tion" in text
    });

    it('should return empty array when no matches', () => {
      component.onSearchChange('nonexistent');
      expect(component.filteredOptions()).toEqual([]);
    });

    it('should get search term via getter', () => {
      component.onSearchChange('test search');
      expect(component.searchTerm()).toBe('test search');
    });
  });

  describe('Chip Label Display', () => {
    it('should return label with count if count exists', () => {
      const option: FilterOption = { value: 'opt1', label: 'Test Option', count: 42 };
      expect(component.getChipLabel(option)).toBe('Test Option (42)');
    });

    it('should return label without count if count is undefined', () => {
      const option: FilterOption = { value: 'opt1', label: 'Test Option' };
      expect(component.getChipLabel(option)).toBe('Test Option');
    });

    it('should return label with count 0', () => {
      const option: FilterOption = { value: 'opt1', label: 'Test Option', count: 0 };
      expect(component.getChipLabel(option)).toBe('Test Option (0)');
    });
  });

  describe('Chip Click - Multi-Select Mode', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('mode', 'multi');
      fixture.componentRef.setInput('allowDeselect', true);
      fixture.componentRef.setInput('selectedValues', []);
      fixture.detectChanges();
    });

    it('should emit selectionChanged event with selected:true when clicking an unselected chip', () => {
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);

      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: true,
      });
    });

    it('should emit selectionChanged event with selected:false when clicking a selected chip', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);

      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: false,
      });
    });

    it('should not emit event for disabled options', () => {
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[3]); // Disabled option

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should allow multiple selections in multi-select mode', () => {
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);
      component.onChipClick(mockOptions[1]);

      expect(emitSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('Chip Click - Single-Select Mode', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('mode', 'single');
      fixture.componentRef.setInput('allowDeselect', true);
      fixture.detectChanges();
    });

    it('should deselect all other items when selecting a new one in single-select mode', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2']);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[2]); // Click opt3

      // Should emit deselect for opt1 and opt2, then select for opt3
      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: false,
      });
      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt2',
        selected: false,
      });
      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt3',
        selected: true,
      });
    });

    it('should not deselect other items when re-clicking the selected item', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]); // Click opt1 again

      // Should only emit the deselect for opt1 itself
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: false,
      });
    });
  });

  describe('Allow Deselect Setting', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
    });

    it('should allow deselection when allowDeselect is true', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      fixture.componentRef.setInput('allowDeselect', true);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);

      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: false,
      });
    });

    it('should prevent deselection when allowDeselect is false', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      fixture.componentRef.setInput('allowDeselect', false);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should allow selection even when allowDeselect is false', () => {
      fixture.componentRef.setInput('selectedValues', []);
      fixture.componentRef.setInput('allowDeselect', false);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(mockOptions[0]);

      expect(emitSpy).toHaveBeenCalledWith({
        value: 'opt1',
        selected: true,
      });
    });
  });

  describe('Selection Summary', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
    });

    it('should show "None selected" when no items are selected', () => {
      fixture.componentRef.setInput('selectedValues', []);
      const summary = component.selectionSummary();
      // The translation returns the key as fallback, so check for the key or translated value
      expect(summary === 'None selected' || summary.includes('noneSelected')).toBe(true);
    });

    it('should show "All selected" when all items are selected', () => {
      fixture.componentRef.setInput(
        'selectedValues',
        mockOptions.map((opt) => opt.value)
      );
      const summary = component.selectionSummary();
      expect(summary === 'All selected' || summary.includes('allSelected')).toBe(true);
    });

    it('should show count summary for partial selection', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2']);
      const summary = component.selectionSummary();
      // Summary should contain the count information
      expect(summary).toContain('2');
      expect(summary).toContain('4');
    });

    it('should show "1 of X selected" for single item selection', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1']);
      const summary = component.selectionSummary();
      expect(summary).toContain('1');
      expect(summary).toContain('4');
    });
  });

  describe('Select All / Deselect All', () => {
    it('should emit selectAll output when onSelectAll is called', () => {
      const emitSpy = jest.spyOn(component.selectAll, 'emit');
      component.onSelectAll();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should emit deselectAll output when onDeselectAll is called', () => {
      const emitSpy = jest.spyOn(component.deselectAll, 'emit');
      component.onDeselectAll();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('Collapse Expansion', () => {
    it('should handle collapse expanded change event', () => {
      const event = new CustomEvent('expanded', { detail: { expanded: true } });
      expect(() => component.onExpandedChange(event as any)).not.toThrow();
    });
  });

  describe('Filter with Search Terms', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', mockOptions);
    });

    it('should respect allSelected state with filtered results', () => {
      // For testing allSelected with filtered results, we need options that match search clearly
      const testOptions: FilterOption[] = [
        { value: 'cat1', label: 'Category 1' },
        { value: 'cat2', label: 'Category 2' },
        { value: 'other', label: 'Other Item' },
      ];
      fixture.componentRef.setInput('options', testOptions);
      fixture.componentRef.setInput('selectedValues', ['cat1', 'cat2']);
      fixture.detectChanges();

      // Search to filter to only cat1 and cat2
      component.onSearchChange('Category');
      expect(component.allSelected()).toBe(true); // All filtered options (cat1, cat2) are selected

      // Reset and test partial selection
      fixture.componentRef.setInput('selectedValues', ['cat1']);
      fixture.detectChanges();

      component.onSearchChange('Category');
      expect(component.allSelected()).toBe(false); // Not all filtered options are selected
    });

    it('should update someSelected with search filter', () => {
      const testOptions: FilterOption[] = [
        { value: 'cat1', label: 'Category 1' },
        { value: 'cat2', label: 'Category 2' },
        { value: 'other', label: 'Other Item' },
      ];
      fixture.componentRef.setInput('options', testOptions);

      // Test with one of multiple items selected
      fixture.componentRef.setInput('selectedValues', ['cat1']);
      fixture.detectChanges();

      // Search for options that contain "Category" - multiple visible but only one selected
      component.onSearchChange('Category');
      // Both cat1 and cat2 match, only cat1 is selected
      // In the logic, someSelected is true when selectedCount > 0 AND selectedCount < filtered.length
      // So with 1 selected and 2 filtered: 1 > 0 && 1 < 2 = true
      const result = component.someSelected();
      expect(result).toBe(true); // Multiple visible but only one selected
    });

    it('should update allSelected to false when search returns empty', () => {
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt2', 'opt3']);
      fixture.detectChanges();

      component.onSearchChange('nonexistent');
      expect(component.allSelected()).toBe(false); // No options match
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty options array', () => {
      fixture.componentRef.setInput('options', []);
      fixture.componentRef.setInput('selectedValues', []);
      fixture.detectChanges();

      expect(component.filteredOptions()).toEqual([]);
      expect(component.hasActiveFilter()).toBe(false);
      expect(component.allSelected()).toBe(false);
      expect(component.someSelected()).toBe(false);
      expect(component.noneSelected()).toBe(true);
    });

    it('should handle selectedValues with values not in options array', () => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('selectedValues', ['opt1', 'nonexistent']);
      fixture.detectChanges();

      expect(component.isSelected('opt1')).toBe(true);
      expect(component.isSelected('nonexistent')).toBe(true);
      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should handle duplicate values in selectedValues', () => {
      fixture.componentRef.setInput('options', mockOptions);
      fixture.componentRef.setInput('selectedValues', ['opt1', 'opt1', 'opt2']);
      fixture.detectChanges();

      expect(component.isSelected('opt1')).toBe(true);
      expect(component.isSelected('opt2')).toBe(true);
      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should handle all options being disabled', () => {
      const disabledOptions: FilterOption[] = [
        { value: 'opt1', label: 'Option 1', disabled: true },
        { value: 'opt2', label: 'Option 2', disabled: true },
      ];

      fixture.componentRef.setInput('options', disabledOptions);
      fixture.componentRef.setInput('selectedValues', []);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onChipClick(disabledOptions[0]);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
});
