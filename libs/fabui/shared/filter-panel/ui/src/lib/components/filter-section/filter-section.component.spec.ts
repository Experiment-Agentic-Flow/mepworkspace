import { Component, DebugElement, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { FilterOption } from '../filter-panel.models';
import { FilterSectionComponent } from './filter-section.component';

@Component({
  selector: 'test-host',
  standalone: true,
  imports: [FilterSectionComponent],
  template: `
    <fabui-filter-section
      [title]="title"
      [options]="options"
      [selectedValues]="selectedValues"
      [showSearch]="showSearch"
      [expanded]="expanded"
      [preserveInputOrder]="preserveInputOrder"
      (selectionChanged)="onSelectionChanged($event)"
      (selectAll)="onSelectAll()"
      (deselectAll)="onDeselectAll()"
    >
    </fabui-filter-section>
  `,
})
class TestHostComponent {
  title = 'Status';
  options: FilterOption[] = [
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
    { value: 'archived', label: 'Archived', disabled: true },
  ];
  selectedValues: string[] = ['open'];
  showSearch = true;
  expanded = true;
  preserveInputOrder = false;

  selectionData: { value: string; selected: boolean } | null = null;
  selectAllCount = 0;
  deselectAllCount = 0;

  onSelectionChanged(event: { value: string; selected: boolean }): void {
    this.selectionData = event;
  }

  onSelectAll(): void {
    this.selectAllCount++;
  }

  onDeselectAll(): void {
    this.deselectAllCount++;
  }
}

describe('FilterSectionComponent', () => {
  let hostComponent: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let component: FilterSectionComponent;
  let componentElement: DebugElement;

  beforeEach(async () => {
    const translationMap: Record<string, string> = {
      'sharedComponents.search': 'Search',
      'sharedComponents.selectAll': 'Select All',
      'sharedComponents.deselectAll': 'Deselect All',
      'sharedComponents.no': 'No',
      'sharedComponents.lowerCase.foundMatching': 'found matching',
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate: (key: string) => translationMap[key] ?? key,
      getActiveLang: () => 'en',
      config: {
        availableLangs: ['en'],
        defaultLang: 'en',
        reRenderOnLangChange: false,
      },
      langChanges$: of('en'),
    };

    await TestBed.configureTestingModule({
      imports: [
        FilterSectionComponent,
        TestHostComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedComponents: {
                search: 'Search',
                selectAll: 'Select All',
                deselectAll: 'Deselect All',
                no: 'No',
                lowerCase: {
                  foundMatching: 'found matching',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
      ],
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    componentElement = fixture.debugElement.query(By.directive(FilterSectionComponent));
    component = componentElement.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with host input values', () => {
      expect(component.title()).toBe('Status');
      expect(component.options()).toHaveLength(3);
      expect(component.selectedValues()).toEqual(['open']);
      expect(component.showSearch()).toBe(true);
      expect(component.expanded()).toBe(true);
    });
  });

  describe('Filtering', () => {
    it('should return all options when search is empty', () => {
      component.onSearchChange('');
      expect(component.filteredOptions()).toHaveLength(3);
    });

    it('should filter options by label and value', () => {
      component.onSearchChange('clos');
      const filtered = component.filteredOptions();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].value).toBe('closed');
    });
  });

  describe('Selection State', () => {
    it('should mark allSelected when every filtered option is selected', () => {
      hostComponent.selectedValues = ['open', 'closed'];
      hostComponent.options = [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
      ];
      fixture.detectChanges();

      expect(component.allSelected()).toBe(true);
    });

    it('should mark someSelected when some filtered options are selected', () => {
      hostComponent.selectedValues = ['open'];
      hostComponent.options = [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
      ];
      fixture.detectChanges();

      expect(component.someSelected()).toBe(true);
    });

    it('should mark hasActiveFilter when selections exist', () => {
      expect(component.hasActiveFilter()).toBe(true);

      hostComponent.selectedValues = [];
      fixture.detectChanges();

      expect(component.hasActiveFilter()).toBe(false);
    });
  });

  describe('Events', () => {
    it('should emit selectionChanged when option is clicked', () => {
      component.onItemClick('open');
      expect(hostComponent.selectionData).toEqual({ value: 'open', selected: false });
    });

    it('should not emit selectionChanged for disabled option', () => {
      hostComponent.selectionData = null;
      component.onItemClick('archived');
      expect(hostComponent.selectionData).toBeNull();
    });

    it('should emit selectAll and deselectAll events', () => {
      component.onSelectAll();
      component.onDeselectAll();

      expect(hostComponent.selectAllCount).toBe(1);
      expect(hostComponent.deselectAllCount).toBe(1);
    });
  });

  describe('Search Handling', () => {
    it('should update searchTerm when search changes', () => {
      component.onSearchChange('arch');
      expect(component.searchTerm()).toBe('arch');
    });
  });

  describe('Sorting', () => {
    it('should sort options alphabetically by label when no search term', () => {
      hostComponent.options = [
        { value: 'z', label: 'Zebra' },
        { value: 'a', label: 'Apple' },
        { value: 'm', label: 'Mango' },
      ];
      fixture.detectChanges();

      const labels = component.filteredOptions().map((o) => o.label);
      expect(labels).toEqual(['Apple', 'Mango', 'Zebra']);
    });

    it('should keep blank-value option at the top regardless of label', () => {
      hostComponent.options = [
        { value: 'z', label: 'Zebra' },
        { value: '', label: 'All' },
        { value: 'a', label: 'Apple' },
      ];
      fixture.detectChanges();

      const opts = component.filteredOptions();
      expect(opts[0].value).toBe('');
      expect(opts.slice(1).map((o) => o.label)).toEqual(['Apple', 'Zebra']);
    });

    it('should keep blank-value option at top after search filtering', () => {
      hostComponent.options = [
        { value: 'z', label: 'Zebra' },
        { value: '', label: 'All statuses' },
        { value: 'a', label: 'Active' },
      ];
      fixture.detectChanges();
      component.onSearchChange('a');

      const opts = component.filteredOptions();
      expect(opts[0].value).toBe('');
      expect(opts.slice(1).map((option) => option.label)).toEqual(['Active', 'Zebra']);
    });

    it('should preserve the provided option order when preserveInputOrder is enabled', () => {
      hostComponent.preserveInputOrder = true;
      hostComponent.options = [
        { value: 'z', label: 'Zebra' },
        { value: 'a', label: 'Apple' },
        { value: 'm', label: 'Mango' },
      ];
      fixture.detectChanges();

      const labels = component.filteredOptions().map((o) => o.label);
      expect(labels).toEqual(['Zebra', 'Apple', 'Mango']);
    });
  });
});
