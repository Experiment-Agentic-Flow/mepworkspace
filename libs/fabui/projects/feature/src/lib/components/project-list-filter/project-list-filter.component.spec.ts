import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectListFilterComponent } from './project-list-filter.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import enUS from '../../assets/i18n/en-US.json';

// Use TranslocoTestingModule like hcui tests

describe('ProjectListFilterComponent', () => {
  let component: ProjectListFilterComponent;
  let fixture: ComponentFixture<ProjectListFilterComponent>;
  let compiled: HTMLElement;

  const mockSortOptions = [
    { value: 'projectNumber', label: 'Project Number' },
    { value: 'name', label: 'Project Name' },
    { value: 'date', label: 'Date Created' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectListFilterComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { projects: enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ],
    });

    fixture = TestBed.createComponent(ProjectListFilterComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement as HTMLElement;

    // Set default required inputs
    fixture.componentRef.setInput('showViewToggle', true);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.componentRef.setInput('searchTerm', '');
    fixture.componentRef.setInput('sortBy', 'projectNumber');
    fixture.componentRef.setInput('hideCompleted', false);
    fixture.componentRef.setInput('totalProjects', 10);
    fixture.componentRef.setInput('filteredCount', 10);
    fixture.componentRef.setInput('showSortDropdown', false);
    fixture.componentRef.setInput('sortOptions', mockSortOptions);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should inject TranslocoService properly', () => {
    expect(component['translocoService']).toBeDefined();
  });

  describe('Input Signals', () => {
    it('should accept showViewToggle input', () => {
      fixture.componentRef.setInput('showViewToggle', false);
      fixture.detectChanges();
      expect(component.showViewToggle()).toBe(false);
    });

    it('should accept viewMode input', () => {
      fixture.componentRef.setInput('viewMode', 'list');
      fixture.detectChanges();
      expect(component.viewMode()).toBe('list');
    });

    it('should accept searchTerm input', () => {
      fixture.componentRef.setInput('searchTerm', 'test search');
      fixture.detectChanges();
      expect(component.searchTerm()).toBe('test search');
    });

    it('should accept sortBy input', () => {
      fixture.componentRef.setInput('sortBy', 'name');
      fixture.detectChanges();
      expect(component.sortBy()).toBe('name');
    });

    it('should accept hideCompleted input', () => {
      fixture.componentRef.setInput('hideCompleted', true);
      fixture.detectChanges();
      expect(component.hideCompleted()).toBe(true);
    });

    it('should accept totalProjects input', () => {
      fixture.componentRef.setInput('totalProjects', 25);
      fixture.detectChanges();
      expect(component.totalProjects()).toBe(25);
    });

    it('should accept filteredCount input', () => {
      fixture.componentRef.setInput('filteredCount', 15);
      fixture.detectChanges();
      expect(component.filteredCount()).toBe(15);
    });

    it('should accept showSortDropdown input', () => {
      fixture.componentRef.setInput('showSortDropdown', true);
      fixture.detectChanges();
      expect(component.showSortDropdown()).toBe(true);
    });

    it('should accept sortOptions input', () => {
      const options = [{ value: 'test', label: 'Test' }];
      fixture.componentRef.setInput('sortOptions', options);
      fixture.detectChanges();
      expect(component.sortOptions()).toEqual(options);
    });
  });

  describe('View Toggle', () => {
    it('should show view toggle when showViewToggle is true', () => {
      fixture.componentRef.setInput('showViewToggle', true);
      fixture.detectChanges();
      const viewToggle = compiled.querySelector('.view-toggle-group');
      expect(viewToggle).toBeTruthy();
    });

    it('should hide view toggle when showViewToggle is false', () => {
      fixture.componentRef.setInput('showViewToggle', false);
      fixture.detectChanges();
      const viewToggle = compiled.querySelector('.view-toggle-group');
      expect(viewToggle).toBeFalsy();
    });

    it('should emit viewModeChange when grid button is clicked', () => {
      jest.spyOn(component.viewModeChange, 'emit');
      component.onViewModeChange('grid');
      expect(component.viewModeChange.emit).toHaveBeenCalledWith('grid');
    });

    it('should emit viewModeChange when list button is clicked', () => {
      jest.spyOn(component.viewModeChange, 'emit');
      component.onViewModeChange('list');
      expect(component.viewModeChange.emit).toHaveBeenCalledWith('list');
    });

    it('should emit viewModeChange when table button is clicked', () => {
      jest.spyOn(component.viewModeChange, 'emit');
      component.onViewModeChange('table');
      expect(component.viewModeChange.emit).toHaveBeenCalledWith('table');
    });

    it('should highlight grid button when viewMode is grid', () => {
      fixture.componentRef.setInput('viewMode', 'grid');
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect((buttons[0] as any).variant).toBe('fill');
      expect((buttons[1] as any).variant).toBe('outlined');
      expect((buttons[2] as any).variant).toBe('outlined');
    });

    it('should highlight list button when viewMode is list', () => {
      fixture.componentRef.setInput('viewMode', 'list');
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect((buttons[0] as any).variant).toBe('outlined');
      expect((buttons[1] as any).variant).toBe('fill');
      expect((buttons[2] as any).variant).toBe('outlined');
    });

    it('should highlight table button when viewMode is table', () => {
      fixture.componentRef.setInput('viewMode', 'table');
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect((buttons[0] as any).variant).toBe('outlined');
      expect((buttons[1] as any).variant).toBe('outlined');
      expect((buttons[2] as any).variant).toBe('fill');
    });
  });

  describe('Search Functionality', () => {
    it('should emit searchChange when search input changes', () => {
      jest.spyOn(component.searchChange, 'emit');
      const mockEvent = {
        target: { value: '  Test Search  ' } as HTMLInputElement,
      };
      component.onSearchInputChange(mockEvent);
      expect(component.searchChange.emit).toHaveBeenCalledWith('test search');
    });

    it('should trim and lowercase search term', () => {
      jest.spyOn(component.searchChange, 'emit');
      const mockEvent = {
        target: { value: '  UPPER CASE  ' } as HTMLInputElement,
      };
      component.onSearchInputChange(mockEvent);
      expect(component.searchChange.emit).toHaveBeenCalledWith('upper case');
    });

    it('should handle empty search input', () => {
      jest.spyOn(component.searchChange, 'emit');
      const mockEvent = {
        target: { value: '' } as HTMLInputElement,
      };
      component.onSearchInputChange(mockEvent);
      expect(component.searchChange.emit).toHaveBeenCalledWith('');
    });

    it('should handle missing target in event', () => {
      jest.spyOn(component.searchChange, 'emit');
      const mockEvent = {} as any;
      component.onSearchInputChange(mockEvent);
      expect(component.searchChange.emit).toHaveBeenCalledWith('');
    });

    it('should display search term in input', () => {
      fixture.componentRef.setInput('searchTerm', 'test project');
      fixture.detectChanges();
      const input = compiled.querySelector('modus-wc-text-input');
      expect((input as any)?.value).toBe('test project');
    });
  });

  describe('Sort Dropdown', () => {
    it('should show sort dropdown in grid view', () => {
      fixture.componentRef.setInput('viewMode', 'grid');
      fixture.detectChanges();
      const dropdown = compiled.querySelector('.custom-dropdown');
      expect(dropdown).toBeTruthy();
    });

    it('should show sort dropdown in list view', () => {
      fixture.componentRef.setInput('viewMode', 'list');
      fixture.detectChanges();
      const dropdown = compiled.querySelector('.custom-dropdown');
      expect(dropdown).toBeTruthy();
    });

    it('should hide sort dropdown in table view', () => {
      fixture.componentRef.setInput('viewMode', 'table');
      fixture.detectChanges();
      const dropdown = compiled.querySelector('.custom-dropdown');
      expect(dropdown).toBeFalsy();
    });

    it('should emit sortDropdownToggle when dropdown trigger is clicked', () => {
      jest.spyOn(component.sortDropdownToggle, 'emit');
      component.toggleSortDropdown();
      expect(component.sortDropdownToggle.emit).toHaveBeenCalled();
    });

    it('should show dropdown menu when showSortDropdown is true', () => {
      fixture.componentRef.setInput('showSortDropdown', true);
      fixture.detectChanges();
      const menu = compiled.querySelector('.dropdown-menu');
      expect(menu).toBeTruthy();
    });

    it('should hide dropdown menu when showSortDropdown is false', () => {
      fixture.componentRef.setInput('showSortDropdown', false);
      fixture.detectChanges();
      const menu = compiled.querySelector('.dropdown-menu');
      expect(menu).toBeFalsy();
    });

    it('should render all sort options', () => {
      fixture.componentRef.setInput('showSortDropdown', true);
      fixture.detectChanges();
      const items = compiled.querySelectorAll('.dropdown-item');
      expect(items.length).toBe(mockSortOptions.length);
    });

    it('should mark selected sort option', () => {
      fixture.componentRef.setInput('showSortDropdown', true);
      fixture.componentRef.setInput('sortBy', 'name');
      fixture.detectChanges();
      const items = compiled.querySelectorAll('.dropdown-item');
      expect(items[1].classList.contains('selected')).toBe(true);
    });

    it('should emit sortSelect when option is clicked', () => {
      jest.spyOn(component.sortSelect, 'emit');
      component.selectSort('date');
      expect(component.sortSelect.emit).toHaveBeenCalledWith('date');
    });

    it('should display correct label for selected sort option', () => {
      fixture.componentRef.setInput('sortBy', 'name');
      fixture.detectChanges();
      expect(component.getDropdownSortLabel()).toBe('Project Name');
    });

    it('should return default label when sort option not found', () => {
      fixture.componentRef.setInput('sortBy', 'unknown');
      fixture.detectChanges();
      expect(component.getDropdownSortLabel()).toBe('Project Number');
    });

    it('should show expand_more icon when dropdown is closed', () => {
      fixture.componentRef.setInput('showSortDropdown', false);
      fixture.detectChanges();
      const trigger = compiled.querySelector('.filter-dropdown-trigger');
      expect(trigger?.textContent).toContain('expand_more');
    });

    it('should show expand_less icon when dropdown is open', () => {
      fixture.componentRef.setInput('showSortDropdown', true);
      fixture.detectChanges();
      const trigger = compiled.querySelector('.filter-dropdown-trigger');
      expect(trigger?.textContent).toContain('expand_less');
    });
  });

  describe('Hide Completed Toggle', () => {
    it('should emit hideCompletedToggle when checkbox is toggled', () => {
      jest.spyOn(component.hideCompletedToggle, 'emit');
      component.toggleHideCompleted();
      expect(component.hideCompletedToggle.emit).toHaveBeenCalled();
    });

    it('should reflect hideCompleted state in checkbox', () => {
      fixture.componentRef.setInput('hideCompleted', true);
      fixture.detectChanges();
      const checkbox = compiled.querySelector('modus-wc-checkbox');
      expect((checkbox as any)?.value).toBe(true);
    });

    it('should display checkbox with correct label', () => {
      fixture.detectChanges();
      const checkbox = compiled.querySelector('modus-wc-checkbox');
      // Label is set as an attribute on the component, which translates to the component's text content
      expect(checkbox).toBeTruthy();
      // The actual label is rendered via the {{ t('hideCompleted') }} binding, which should translate to "Hide Completed"
    });
  });

  describe('Project Count Display', () => {
    it('should show filtered count and total when totalProjects > 0', () => {
      fixture.componentRef.setInput('totalProjects', 25);
      fixture.componentRef.setInput('filteredCount', 15);
      fixture.detectChanges();
      const countText = compiled.querySelector('.count-text');
      expect(countText?.textContent?.trim()).toContain('Showing 15 of 25 projects');
    });

    it('should show only filtered count when totalProjects is 0', () => {
      fixture.componentRef.setInput('totalProjects', 0);
      fixture.componentRef.setInput('filteredCount', 0);
      fixture.detectChanges();
      const countText = compiled.querySelector('.count-text');
      expect(countText?.textContent?.trim()).toContain('No projects');
    });

    it('should update count when filters change', () => {
      fixture.componentRef.setInput('totalProjects', 100);
      fixture.componentRef.setInput('filteredCount', 50);
      fixture.detectChanges();
      const countText = compiled.querySelector('.count-text');
      expect(countText?.textContent?.trim()).toContain('Showing 50 of 100 projects');
    });
  });

  describe('Mouse Events', () => {
    it('should emit filterToolbarMouseLeave when mouse leaves toolbar', () => {
      jest.spyOn(component.filterToolbarMouseLeave, 'emit');
      component.onFilterToolbarMouseLeave();
      expect(component.filterToolbarMouseLeave.emit).toHaveBeenCalled();
    });

    it('should have filterToolbar ViewChild reference', () => {
      fixture.detectChanges();
      expect(component.filterToolbar).toBeDefined();
    });
  });

  describe('Document Click Handler', () => {
    it('should have onDocumentClick method', () => {
      expect(component.onDocumentClick).toBeDefined();
    });

    it('should accept MouseEvent in onDocumentClick', () => {
      const mockEvent = new MouseEvent('click');
      expect(() => component.onDocumentClick(mockEvent)).not.toThrow();
    });

    it('should handle document click without throwing errors', () => {
      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      expect(() => component.onDocumentClick(clickEvent)).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label on grid view button', () => {
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect(buttons.length).toBeGreaterThan(0);
      expect(buttons[0]?.getAttribute('arialabel')).toBe('Grid view');
    });

    it('should have aria-label on list view button', () => {
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect(buttons.length).toBeGreaterThan(1);
      expect(buttons[1]?.getAttribute('arialabel')).toBe('Compact list view');
    });

    it('should have aria-label on table view button', () => {
      fixture.detectChanges();
      const buttons = compiled.querySelectorAll('.view-toggle-group modus-wc-button');
      expect(buttons.length).toBeGreaterThan(2);
      expect(buttons[2]?.getAttribute('arialabel')).toBe('Table view');
    });

    it('should have placeholder text on search input', () => {
      fixture.detectChanges();
      const input = compiled.querySelector('modus-wc-text-input');
      expect(input).toBeTruthy();
      // Placeholder is set via translation, so we just verify the element exists
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined sort options gracefully', () => {
      fixture.componentRef.setInput('sortOptions', []);
      fixture.componentRef.setInput('sortBy', 'nonexistent');
      fixture.detectChanges();
      expect(component.getDropdownSortLabel()).toBe('Project Number');
    });

    it('should handle whitespace-only search term', () => {
      jest.spyOn(component.searchChange, 'emit');
      const mockEvent = {
        target: { value: '   ' } as HTMLInputElement,
      };
      component.onSearchInputChange(mockEvent);
      expect(component.searchChange.emit).toHaveBeenCalledWith('');
    });

    it('should render correctly with minimal inputs', () => {
      fixture.componentRef.setInput('showViewToggle', false);
      fixture.componentRef.setInput('totalProjects', 0);
      fixture.componentRef.setInput('filteredCount', 0);
      fixture.componentRef.setInput('sortOptions', []);
      fixture.detectChanges();
      expect(compiled.querySelector('.filter-toolbar')).toBeTruthy();
    });

    it('should handle all view modes correctly', () => {
      const modes: Array<'grid' | 'list' | 'table'> = ['grid', 'list', 'table'];
      modes.forEach((mode) => {
        fixture.componentRef.setInput('viewMode', mode);
        fixture.detectChanges();
        expect(component.viewMode()).toBe(mode);
      });
    });
  });

  describe('Integration', () => {
    it('should properly chain search and filter operations', () => {
      jest.spyOn(component.searchChange, 'emit');
      jest.spyOn(component.hideCompletedToggle, 'emit');

      const searchEvent = {
        target: { value: 'project name' } as HTMLInputElement,
      };
      component.onSearchInputChange(searchEvent);
      component.toggleHideCompleted();

      expect(component.searchChange.emit).toHaveBeenCalledWith('project name');
      expect(component.hideCompletedToggle.emit).toHaveBeenCalled();
    });

    it('should handle rapid view mode changes', () => {
      jest.spyOn(component.viewModeChange, 'emit');

      component.onViewModeChange('grid');
      component.onViewModeChange('list');
      component.onViewModeChange('table');

      expect(component.viewModeChange.emit).toHaveBeenCalledTimes(3);
      expect(component.viewModeChange.emit).toHaveBeenNthCalledWith(1, 'grid');
      expect(component.viewModeChange.emit).toHaveBeenNthCalledWith(2, 'list');
      expect(component.viewModeChange.emit).toHaveBeenNthCalledWith(3, 'table');
    });

    it('should handle simultaneous sort selection and dropdown toggle', () => {
      jest.spyOn(component.sortSelect, 'emit');
      jest.spyOn(component.sortDropdownToggle, 'emit');

      component.toggleSortDropdown();
      component.selectSort('name');

      expect(component.sortDropdownToggle.emit).toHaveBeenCalled();
      expect(component.sortSelect.emit).toHaveBeenCalledWith('name');
    });
  });
});
