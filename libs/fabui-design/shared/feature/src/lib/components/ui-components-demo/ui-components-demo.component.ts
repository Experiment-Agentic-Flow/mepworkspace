import { ChangeDetectionStrategy, Component, signal, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
// Standard Modus 2.0 components
import {
  ModusWcButton,
  ModusWcTextInput,
  ModusWcSelect,
  ModusWcSwitch,
  ModusWcTextarea,
  ModusWcCheckbox,
  ModusWcRadio,
  ModusWcNumberInput,
  ModusWcDate,
  ModusWcBadge,
  ModusWcProgress,
  ModusWcAlert,
  ModusWcIcon,
  ModusWcLoader,
  ModusWcTabs,
  ModusWcChip,
  ModusWcTooltip,
  ModusWcModal,
  ModusWcAccordion,
  ModusWcCollapse,
  ModusWcSkeleton,
} from '@trimble-oss/moduswebcomponents-angular';

// Custom panel components (not in Modus 2.0)
import {
  ModusWcSidePanelComponent,
  ModusWcFloatingToolbarComponent,
  ModusWcStaticToolbarComponent,
  ModusWcDockedPanelContainerComponent,
  SelectOption,
  FloatingToolbarItem,
  ToolbarPosition,
  ToolbarOrientation,
  StaticToolbarDockPosition,
  StaticToolbarAlignment,
  DockedPanelPosition,
} from '../custom-panels';

// Tab type for tabs component
interface Tab {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

// Navigation components from Modus Angular wrappers
import {
  ModusWcNavbar,
  ModusWcSideNavigation,
  ModusWcMenu,
  ModusWcMenuItem,
} from '@trimble-oss/moduswebcomponents-angular';
import { FilterPanelComponent } from '../filter-panel/filter-panel.component';
import {
  FilterPanelConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  ActiveFilterChip,
  BatchFilterApplyEvent,
  DateFilterChangeEvent,
  RangeFilterChangeEvent,
} from '../filter-panel/filter-panel.models';
import { SidePanelHeaderComponent } from '../side-panel-header/side-panel-header.component';
import { CardComponent } from '../card/card.component';
import { MOBILE_BREAKPOINT } from '../custom-panels/component-interfaces';
import { MiniSidenavComponent, NavItem } from '../mini-sidenav/mini-sidenav.component';

@Component({
  selector: 'fabui-ui-components-demo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    // Standard Modus 2.0 components
    ModusWcButton,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcSwitch,
    ModusWcTextarea,
    ModusWcCheckbox,
    ModusWcRadio,
    ModusWcNumberInput,
    ModusWcDate,
    ModusWcBadge,
    ModusWcProgress,
    ModusWcAlert,
    ModusWcIcon,
    ModusWcLoader,
    ModusWcSkeleton,
    ModusWcTabs,
    ModusWcChip,
    ModusWcTooltip,
    ModusWcModal,
    ModusWcAccordion,
    ModusWcCollapse,
    // Custom panel components
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ModusWcDockedPanelContainerComponent,
    // Navigation components
    ModusWcNavbar,
    ModusWcSideNavigation,
    ModusWcMenu,
    ModusWcMenuItem,
    // Shared feature components
    FilterPanelComponent,
    MiniSidenavComponent,
    SidePanelHeaderComponent,
    CardComponent,
  ],
  templateUrl: './ui-components-demo.component.html',
  styleUrls: ['./ui-components-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiComponentsDemoComponent implements OnInit, OnDestroy {
  // Mobile viewport detection (for full-width buttons on mobile)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  // Navigation state
  activeComponentSection = signal<string>('atoms');

  // Navigation items
  componentsNavItems: NavItem[] = [
    {
      id: 'atoms',
      label: 'Atoms',
      icon: 'heart',
      children: [
        { id: 'button', label: 'Button', icon: '' },
        { id: 'text-input', label: 'Text Input', icon: '' },
        { id: 'select', label: 'Select', icon: '' },
        { id: 'switch', label: 'Switch', icon: '' },
        { id: 'textarea', label: 'Textarea', icon: '' },
        { id: 'checkbox', label: 'Checkbox', icon: '' },
        { id: 'radio', label: 'Radio', icon: '' },
        { id: 'number-input', label: 'Number Input', icon: '' },
        { id: 'date', label: 'Date', icon: '' },
        { id: 'badge', label: 'Badge', icon: '' },
        { id: 'chip', label: 'Chip', icon: '' },
        { id: 'icon', label: 'Icon', icon: '' },
        { id: 'progress', label: 'Progress', icon: '' },
        { id: 'skeleton', label: 'Skeleton', icon: '' },
        { id: 'loader', label: 'Loader', icon: '' },
        { id: 'alert', label: 'Alert', icon: '' },
        { id: 'tabs', label: 'Tabs', icon: '' },
        { id: 'accordion', label: 'Accordion', icon: '' },
        { id: 'tooltip', label: 'Tooltip', icon: '' },
      ],
    },
    {
      id: 'navigation',
      label: 'Navigation',
      icon: 'menu',
      children: [
        { id: 'navbar', label: 'Navbar', icon: '' },
        { id: 'side-navigation', label: 'Side Navigation', icon: '' },
      ],
    },
    {
      id: 'molecules',
      label: 'Molecules',
      icon: 'widgets',
      children: [
        { id: 'modal', label: 'Modal', icon: '' },
        { id: 'side-panel', label: 'Side Panel', icon: '' },
        { id: 'side-panel-header', label: 'Side Panel Header', icon: '' },
        { id: 'floating-toolbar', label: 'Floating Toolbar', icon: '' },
        { id: 'static-toolbar', label: 'Static Toolbar', icon: '' },
        { id: 'docked-panel-container', label: 'Docked Panel Container', icon: '' },
        { id: 'stat-cards', label: 'Stat Cards', icon: '' },
        { id: 'mini-sidenav', label: 'Mini Sidenav', icon: '' },
        { id: 'filter-panel', label: 'Filter Panel', icon: '' },
        { id: 'card', label: 'Card', icon: '' },
      ],
    },
    {
      id: 'patterns',
      label: 'Patterns',
      icon: 'code',
      children: [{ id: 'reactive-forms', label: 'Reactive Forms', icon: '' }],
    },
  ];

  // Component catalog for filtering
  components: Array<{ id: string; name: string; category: 'atom' | 'navigation' | 'molecule' | 'pattern' }> = [
    // Atoms - Basic building blocks
    { id: 'button', name: 'Button', category: 'atom' },
    { id: 'text-input', name: 'Text Input', category: 'atom' },
    { id: 'select', name: 'Select', category: 'atom' },
    { id: 'switch', name: 'Switch', category: 'atom' },
    { id: 'textarea', name: 'Textarea', category: 'atom' },
    { id: 'checkbox', name: 'Checkbox', category: 'atom' },
    { id: 'radio', name: 'Radio', category: 'atom' },
    { id: 'number-input', name: 'Number Input', category: 'atom' },
    { id: 'date', name: 'Date', category: 'atom' },
    { id: 'badge', name: 'Badge', category: 'atom' },
    { id: 'chip', name: 'Chip', category: 'atom' },
    { id: 'icon', name: 'Icon', category: 'atom' },
    { id: 'progress', name: 'Progress', category: 'atom' },
    { id: 'skeleton', name: 'Skeleton', category: 'atom' },
    { id: 'loader', name: 'Loader', category: 'atom' },
    { id: 'alert', name: 'Alert', category: 'atom' },
    { id: 'tabs', name: 'Tabs', category: 'atom' },
    { id: 'accordion', name: 'Accordion', category: 'atom' },
    { id: 'tooltip', name: 'Tooltip', category: 'atom' },
    // Navigation - App-level navigation components
    { id: 'navbar', name: 'Navbar', category: 'navigation' },
    { id: 'side-navigation', name: 'Side Navigation', category: 'navigation' },
    // Molecules - Composite components
    { id: 'modal', name: 'Modal', category: 'molecule' },
    { id: 'side-panel', name: 'Side Panel', category: 'molecule' },
    { id: 'side-panel-header', name: 'Side Panel Header', category: 'molecule' },
    { id: 'floating-toolbar', name: 'Floating Toolbar', category: 'molecule' },
    { id: 'static-toolbar', name: 'Static Toolbar', category: 'molecule' },
    { id: 'docked-panel-container', name: 'Docked Panel Container', category: 'molecule' },
    { id: 'stat-cards', name: 'Stat Cards', category: 'molecule' },
    { id: 'mini-sidenav', name: 'Mini Sidenav', category: 'molecule' },
    { id: 'filter-panel', name: 'Filter Panel', category: 'molecule' },
    { id: 'card', name: 'Card', category: 'molecule' },
    // Patterns - Integration examples
    { id: 'reactive-forms', name: 'Reactive Forms', category: 'pattern' },
  ];

  // Navigation demo state
  navbarDemoExpanded = signal(true);
  navbarUserCard = signal({
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatarSrc: undefined,
  });
  navbarVisibility = {
    mainMenu: true,
    user: true,
    apps: false,
    notifications: true,
    search: true,
    searchInput: false,
    help: true,
    ai: false,
  };

  sideNavDemoMenuItems = signal([
    { id: 'home', label: 'Home', icon: 'home', href: '#' },
    { id: 'projects', label: 'Projects', icon: 'folder_project', href: '#' },
    { id: 'reports', label: 'Reports', icon: 'bar_graph', href: '#' },
    { id: 'settings', label: 'Settings', icon: 'settings', href: '#' },
  ]);

  sideNavDemoSelectedItem = signal('home');

  onNavbarHamburgerClick(): void {
    this.navbarDemoExpanded.update((v) => !v);
  }

  onSideNavDemoItemSelect(item: { id: string; label: string; icon: string; href: string }): void {
    this.sideNavDemoSelectedItem.set(item.id);
  }

  onComponentSectionChange(sectionId: string): void {
    this.activeComponentSection.set(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private getComponentCategory(componentId: string): 'atom' | 'navigation' | 'molecule' | 'pattern' | null {
    const component = this.components.find((c) => c.id === componentId);
    return component ? component.category : null;
  }

  shouldShowCategoryHeader(category: 'atom' | 'navigation' | 'molecule' | 'pattern'): boolean {
    const activeSection = this.activeComponentSection();
    // Show header if category is selected OR if any component in that category is selected
    if (activeSection === category || activeSection === `${category}s`) {
      return true;
    }
    // Check if the active section is a component in this category
    const componentCategory = this.getComponentCategory(activeSection);
    return componentCategory !== null && componentCategory === category;
  }

  getCategoryComponentCount(category: 'atom' | 'navigation' | 'molecule' | 'pattern'): number {
    return this.components.filter((c) => c.category === category).length;
  }

  isComponentVisible(componentId: string): boolean {
    const activeSection = this.activeComponentSection();
    const componentCategory = this.getComponentCategory(componentId);

    // If a category is selected, show all components in that category
    if (activeSection === 'atoms' || activeSection === 'molecules' || activeSection === 'patterns') {
      const categoryMap: Record<string, 'atom' | 'molecule' | 'pattern'> = {
        atoms: 'atom',
        molecules: 'molecule',
        patterns: 'pattern',
      };
      const targetCategory = categoryMap[activeSection];
      return componentCategory === targetCategory;
    }

    // If a specific component is selected, show only that component
    return componentId === activeSection;
  }

  // Form state
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    country: ['', Validators.required],
    bio: ['', [Validators.required, Validators.maxLength(200)]],
    notifications: [false],
    terms: [false, Validators.requiredTrue],
    plan: ['basic'],
    quantity: [10, [Validators.required, Validators.min(1), Validators.max(100)]],
  });

  // Select options
  countryOptions: SelectOption[] = [
    { value: 'us', label: 'United States' },
    { value: 'ca', label: 'Canada' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'au', label: 'Australia' },
    { value: 'de', label: 'Germany' },
  ];

  // Component state
  buttonClickCount = signal(0);
  switchChecked = signal(false);
  standaloneSwitch = signal(true);
  checkboxChecked = signal(false);
  checkboxIndeterminate = signal(false);
  radioValue = signal('option1');
  numberValue = signal(42);
  textInputValue = signal('');
  dateValue = signal<string | null>(null);
  activeTabIndex = signal(0);
  progressValue = signal(45);

  // Molecule demo state

  @ViewChild('demoModal') demoModal?: any; // ModusWcModal web component

  // Tabs data
  tabs: Tab[] = [
    { id: 'tab1', label: 'Tab 1', icon: 'home' },
    { id: 'tab2', label: 'Tab 2', icon: 'settings' },
    { id: 'tab3', label: 'Tab 3', icon: 'person' },
    { id: 'tab4', label: 'Disabled', disabled: true },
  ];

  // Tabs without icons
  tabsNoIcons: Tab[] = [
    { id: 'tab1', label: 'Overview' },
    { id: 'tab2', label: 'Details' },
    { id: 'tab3', label: 'Settings' },
    { id: 'tab4', label: 'Disabled', disabled: true },
  ];

  constructor(private fb: FormBuilder) {
    // Constructor intentionally empty - FormBuilder injected for form demos
  }

  ngOnInit(): void {
    this.initMobileDetection();
  }

  ngOnDestroy(): void {
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
  }

  private initMobileDetection(): void {
    if (typeof window === 'undefined') return;
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);
    this.mediaQueryHandler = (e: MediaQueryListEvent) => this.isMobileViewport.set(e.matches);
    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }

  onButtonClick() {
    this.buttonClickCount.update((count) => count + 1);
  }

  onSwitchChange(_event: CustomEvent) {
    this.switchChecked.set(!this.switchChecked());
  }

  onStandaloneSwitchChange(_event: CustomEvent) {
    this.standaloneSwitch.set(!this.standaloneSwitch());
  }

  onCheckboxChange(event: CustomEvent) {
    this.checkboxChecked.set(event.detail.checked);
    this.checkboxIndeterminate.set(false);
  }

  onRadioChange(event: CustomEvent) {
    this.radioValue.set(event.detail.value);
  }

  onNumberChange(event: CustomEvent) {
    this.numberValue.set(event.detail.value);
  }

  onTextInputChange(event: CustomEvent) {
    this.textInputValue.set(event.detail.value);
  }

  onSelectChange(event: CustomEvent) {
    // Select changed
  }

  onSubmit() {
    if (this.form.valid) {
      alert('Form is valid!');
    } else {
      alert('Form has errors.');
    }
  }

  resetForm() {
    this.form.reset();
    this.buttonClickCount.set(0);
    this.switchChecked.set(false);
    this.standaloneSwitch.set(true);
    this.checkboxChecked.set(false);
    this.checkboxIndeterminate.set(false);
    this.radioValue.set('option1');
    this.numberValue.set(42);
    this.textInputValue.set('');
  }

  onDateChange(event: CustomEvent) {
    this.dateValue.set(event.detail.value);
  }

  onTabChange(event: CustomEvent) {
    this.activeTabIndex.set(event.detail.newTab);
  }

  onAlertDismiss() {
    // Alert dismissed
  }

  onChipClose() {
    // Chip closed
  }

  openModal() {
    this.demoModal?.showModal();
  }

  onModalClose() {
    // Modal is already closed by the component
  }

  increaseProgress() {
    this.progressValue.set(Math.min(100, this.progressValue() + 10));
  }

  decreaseProgress() {
    this.progressValue.set(Math.max(0, this.progressValue() - 10));
  }

  // Filter Panel Demo
  filterConfig = signal<FilterPanelConfig>({
    sections: [
      {
        id: 'category',
        title: 'Category',
        options: [
          { value: 'pipe', label: 'Pipe', count: 10 },
          { value: 'fitting', label: 'Fitting', count: 5 },
          { value: 'valve', label: 'Valve', count: 3 },
          { value: 'flange', label: 'Flange', count: 2 },
          { value: 'support', label: 'Support', count: 8 },
        ],
        selectedValues: [],
        expanded: true,
      },
      {
        id: 'status',
        title: 'Status',
        options: [
          { value: 'pending', label: 'Pending', count: 8 },
          { value: 'validated', label: 'Validated', count: 5 },
          { value: 'approved', label: 'Approved', count: 10 },
          { value: 'fabricated', label: 'Fabricated', count: 3 },
          { value: 'shipped', label: 'Shipped', count: 2 },
          { value: 'installed', label: 'Installed', count: 1 },
        ],
        selectedValues: [],
        expanded: true,
      },
      {
        id: 'workPackage',
        title: 'Work Package',
        options: [
          { value: 'wp-001', label: 'Work Package 001', count: 15 },
          { value: 'wp-002', label: 'Work Package 002', count: 12 },
          { value: 'wp-003', label: 'Work Package 003', count: 8 },
          { value: '__unassigned__', label: 'Unassigned', count: 5 },
        ],
        selectedValues: [],
        unassignedValue: '__unassigned__',
        includeUnassigned: false,
        expanded: false,
      },
      {
        id: 'location',
        title: 'Location',
        options: [
          { value: 'floor-1', label: 'Floor 1', count: 20 },
          { value: 'floor-2', label: 'Floor 2', count: 15 },
          { value: 'floor-3', label: 'Floor 3', count: 10 },
          { value: 'area-a', label: 'Area A', count: 12 },
          { value: 'area-b', label: 'Area B', count: 18 },
          { value: 'zone-1', label: 'Zone 1', count: 8 },
          { value: 'zone-2', label: 'Zone 2', count: 5 },
        ],
        selectedValues: [],
        expanded: false,
      },
    ],
    showActiveFiltersBar: true,
    showMainSearch: true,
    mainSearchPlaceholder: 'Search filters...',
    chipColors: {
      status: 'primary',
      category: 'secondary',
      workPackage: 'tertiary',
      location: 'tertiary',
    },
    labelFormatters: {
      status: (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
    },
  });

  // Batch Mode Filter Panel Demo
  batchFilterConfig = signal<FilterPanelConfig>({
    sections: [
      {
        id: 'category',
        title: 'Category',
        options: [
          { value: 'pipe', label: 'Pipe', count: 10 },
          { value: 'fitting', label: 'Fitting', count: 5 },
          { value: 'valve', label: 'Valve', count: 3 },
          { value: 'flange', label: 'Flange', count: 2 },
          { value: 'support', label: 'Support', count: 8 },
        ],
        selectedValues: [],
        expanded: true,
      },
      {
        id: 'status',
        title: 'Status',
        options: [
          { value: 'pending', label: 'Pending', count: 8 },
          { value: 'validated', label: 'Validated', count: 5 },
          { value: 'approved', label: 'Approved', count: 10 },
          { value: 'fabricated', label: 'Fabricated', count: 3 },
          { value: 'shipped', label: 'Shipped', count: 2 },
          { value: 'installed', label: 'Installed', count: 1 },
        ],
        selectedValues: [],
        expanded: true,
      },
      {
        id: 'workPackage',
        title: 'Work Package',
        options: [
          { value: 'wp-001', label: 'Work Package 001', count: 15 },
          { value: 'wp-002', label: 'Work Package 002', count: 12 },
          { value: 'wp-003', label: 'Work Package 003', count: 8 },
        ],
        selectedValues: [],
        expanded: false,
      },
    ],
    showActiveFiltersBar: true,
    showMainSearch: true,
    mainSearchPlaceholder: 'Search filters...',
    batchMode: true,
    applyButtonLabel: 'Apply Filters',
    cancelButtonLabel: 'Cancel',
    chipColors: {
      status: 'primary',
      category: 'secondary',
      workPackage: 'tertiary',
    },
    labelFormatters: {
      status: (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
    },
  });

  // Advanced Section Types Filter Panel Demo (Date, Chips, Range)
  advancedFilterConfig = signal<FilterPanelConfig>({
    sections: [
      {
        id: 'dueDate',
        title: 'Due Date',
        sectionType: 'date',
        options: [],
        selectedValues: [],
        dateFrom: null,
        dateTo: null,
        dateFromLabel: 'From',
        dateToLabel: 'To',
        expanded: true,
      },
      {
        id: 'tags',
        title: 'Tags',
        sectionType: 'chips',
        options: [
          { value: 'urgent', label: 'Urgent', count: 5 },
          { value: 'review', label: 'Review', count: 3 },
          { value: 'blocked', label: 'Blocked', count: 2 },
          { value: 'approved', label: 'Approved', count: 8 },
          { value: 'fabrication', label: 'Fabrication', count: 4 },
          { value: 'design', label: 'Design', count: 6 },
        ],
        selectedValues: [],
        chipsMode: 'multi',
        chipsAllowDeselect: true,
        expanded: true,
      },
      {
        id: 'priority',
        title: 'Priority',
        sectionType: 'chips',
        options: [
          { value: 'critical', label: 'Critical' },
          { value: 'high', label: 'High' },
          { value: 'medium', label: 'Medium' },
          { value: 'low', label: 'Low' },
        ],
        selectedValues: [],
        chipsMode: 'single',
        chipsAllowDeselect: true,
        expanded: true,
      },
      {
        id: 'length',
        title: 'Length',
        sectionType: 'range',
        options: [],
        selectedValues: [],
        rangeMin: 0,
        rangeMax: 100,
        currentMin: null,
        currentMax: null,
        rangeMode: 'feet-inches',
        expanded: false,
      },
      {
        id: 'price',
        title: 'Price',
        sectionType: 'range',
        options: [],
        selectedValues: [],
        rangeMin: 0,
        rangeMax: 10000,
        currentMin: null,
        currentMax: null,
        rangeUnit: '$',
        rangeStep: 100,
        expanded: false,
      },
    ],
    showActiveFiltersBar: true,
    showMainSearch: false,
    chipColors: {
      dueDate: 'primary',
      tags: 'secondary',
      priority: 'tertiary',
      length: 'tertiary',
      price: 'primary',
    },
  });

  onFilterChange(event: FilterChangeEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      if (event.selected) {
        section.selectedValues = [...section.selectedValues, event.value];
      } else {
        section.selectedValues = section.selectedValues.filter((v) => v !== event.value);
      }
      this.filterConfig.set({ ...config });
    }
  }

  onSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      if (event.selectAll) {
        section.selectedValues = section.options.map((opt) => opt.value);
      } else {
        section.selectedValues = [];
      }
      this.filterConfig.set({ ...config });
    }
  }

  onChipRemoved(chip: ActiveFilterChip): void {
    this.onFilterChange({
      sectionId: chip.sectionId,
      value: chip.value,
      selected: false,
    });
  }

  onClearAllFilters(): void {
    const config = this.filterConfig();
    config.sections.forEach((section) => {
      section.selectedValues = [];
      section.includeUnassigned = false;
    });
    this.filterConfig.set({ ...config });
  }

  // Batch Mode Filter Panel Handlers
  onBatchFiltersApplied(event: BatchFilterApplyEvent): void {
    const config = this.batchFilterConfig();

    // Apply all filter changes
    event.filterChanges.forEach((change) => {
      const section = config.sections.find((s) => s.id === change.sectionId);
      if (section) {
        if (change.selected) {
          section.selectedValues = [...new Set([...section.selectedValues, change.value])];
        } else {
          section.selectedValues = section.selectedValues.filter((v) => v !== change.value);
        }
      }
    });

    // Apply all select all changes
    event.selectAllChanges.forEach((change) => {
      const section = config.sections.find((s) => s.id === change.sectionId);
      if (section) {
        if (change.selectAll) {
          section.selectedValues = section.options.map((opt) => opt.value);
        } else {
          section.selectedValues = [];
        }
      }
    });

    this.batchFilterConfig.set({ ...config });
  }

  onBatchFiltersCancelled(): void {
    // Reset to original state - in a real app, you might reload from a saved state
    // For demo purposes, we'll just keep the current config
  }

  // Advanced Filter Panel Handlers (Date, Chips, Range)
  onAdvancedFilterChange(event: FilterChangeEvent): void {
    const config = this.advancedFilterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      if (event.selected) {
        section.selectedValues = [...section.selectedValues, event.value];
      } else {
        section.selectedValues = section.selectedValues.filter((v) => v !== event.value);
      }
      this.advancedFilterConfig.set({ ...config });
    }
  }

  onAdvancedSelectAll(event: FilterSelectAllEvent): void {
    const config = this.advancedFilterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      if (event.selectAll) {
        section.selectedValues = section.options.map((opt) => opt.value);
      } else {
        section.selectedValues = [];
      }
      this.advancedFilterConfig.set({ ...config });
    }
  }

  onAdvancedDateChange(event: DateFilterChangeEvent): void {
    const config = this.advancedFilterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      section.dateFrom = event.dateFrom;
      section.dateTo = event.dateTo;
      this.advancedFilterConfig.set({ ...config });
    }
  }

  onAdvancedRangeChange(event: RangeFilterChangeEvent): void {
    const config = this.advancedFilterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (section) {
      section.currentMin = event.minValue;
      section.currentMax = event.maxValue;
      this.advancedFilterConfig.set({ ...config });
    }
  }

  onAdvancedChipRemoved(chip: ActiveFilterChip): void {
    // Check if it's a date or range chip
    if (chip.id.endsWith('-date')) {
      this.onAdvancedDateChange({
        sectionId: chip.sectionId,
        dateFrom: null,
        dateTo: null,
      });
    } else if (chip.id.endsWith('-range')) {
      this.onAdvancedRangeChange({
        sectionId: chip.sectionId,
        minValue: null,
        maxValue: null,
      });
    } else {
      this.onAdvancedFilterChange({
        sectionId: chip.sectionId,
        value: chip.value,
        selected: false,
      });
    }
  }

  onAdvancedClearAll(): void {
    const config = this.advancedFilterConfig();
    config.sections.forEach((section) => {
      section.selectedValues = [];
      section.dateFrom = null;
      section.dateTo = null;
      section.currentMin = null;
      section.currentMax = null;
    });
    this.advancedFilterConfig.set({ ...config });
  }

  // Side Panel Header actions
  sidePanelHeaderActions = [
    { icon: 'refresh', title: 'Refresh', action: () => this.onSidePanelHeaderRefresh() },
    { icon: 'close', title: 'Close', action: () => this.onSidePanelHeaderClose() },
  ];

  sidePanelHeaderActionsNoBadge = [
    { icon: 'settings', title: 'Settings', action: () => this.onSidePanelHeaderSettings() },
  ];

  onSidePanelHeaderRefresh(): void {
    alert('Refresh clicked');
  }

  onSidePanelHeaderClose(): void {
    alert('Close clicked');
  }

  onSidePanelHeaderSettings(): void {
    alert('Settings clicked');
  }

  // Mini sidenav demo state
  miniSidenavDemoActiveSection = signal('item1');

  // Handler for mini sidenav demo
  onMiniSidenavDemoChange(sectionId: string): void {
    this.miniSidenavDemoActiveSection.set(sectionId);
  }

  // Interactive demo state
  interactiveDemoActiveSection = signal('overview');

  interactiveDemoNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      children: [
        { id: 'overview', label: 'Overview', icon: '' },
        { id: 'projects', label: 'Projects', icon: '' },
      ],
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      children: [
        { id: 'settings', label: 'General', icon: '' },
        { id: 'reports', label: 'Reports', icon: '' },
      ],
    },
  ];

  onInteractiveDemoSectionChange(sectionId: string): void {
    this.interactiveDemoActiveSection.set(sectionId);
  }

  // Sample card data for Card component demo
  sampleCards = signal([
    {
      id: '1',
      name: 'Sample Project 1',
      description: 'A sample project for demonstration',
      statusText: 'Active',
      statusColor: 'success',
      priorityText: 'High',
      priorityColor: 'danger',
      completion: 75,
      location: 'Building A',
      tags: ['urgent', 'fabrication'],
    },
    {
      id: '2',
      name: 'Sample Project 2',
      description: 'Another sample project',
      statusText: 'Planning',
      statusColor: 'warning',
      priorityText: 'Medium',
      priorityColor: 'secondary',
      completion: 30,
      location: 'Building B',
      tags: ['design'],
    },
  ]);

  // Side Panel Demo State
  sidePanelOpen = signal(false);
  sidePanelMode = signal<'floating' | 'docked'>('floating');
  sidePanelPosition = signal<'top' | 'bottom' | 'left' | 'right'>('left');
  sidePanelWidth = signal(400);
  sidePanelHeight = signal(500);
  sidePanelCollapsed = signal(false);

  toggleSidePanel(): void {
    this.sidePanelOpen.set(!this.sidePanelOpen());
  }

  onSidePanelClose(): void {
    this.sidePanelOpen.set(false);
  }

  onSidePanelCollapse(collapsed: boolean): void {
    this.sidePanelCollapsed.set(collapsed);
  }

  onSidePanelSizeChange(size: { width?: number; height?: number }): void {
    if (size.width) this.sidePanelWidth.set(size.width);
    if (size.height) this.sidePanelHeight.set(size.height);
  }

  sidePanelAllowDetach = signal(true); // Enable by default for demo

  // Floating Toolbar Demo State
  floatingToolbarItems: FloatingToolbarItem[] = [
    { id: 'home', icon: 'home', label: 'Home', tooltip: 'Go to home' },
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers', active: true },
    { id: 'clipboard', icon: 'clipboard', label: 'Clipboard', tooltip: 'Open clipboard', divider: true },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Open settings' },
    { id: 'help', icon: 'help', label: 'Help', tooltip: 'Get help', disabled: true },
  ];

  floatingToolbarPosition = signal<ToolbarPosition>('top-left');
  floatingToolbarOrientation = signal<ToolbarOrientation>('horizontal');
  floatingToolbarCompact = signal(false);
  floatingToolbarShowLabels = signal(false);
  floatingToolbarDraggable = signal(false);
  floatingToolbarDocked = signal(false);
  floatingToolbarVariant = signal<'white' | 'light-gray' | 'gray'>('white');
  floatingToolbarActiveItems = signal<Set<string>>(new Set(['layers']));

  onFloatingToolbarItemClick(item: FloatingToolbarItem): void {
    // Toggle active state for demo
    const activeItems = new Set(this.floatingToolbarActiveItems());
    if (activeItems.has(item.id)) {
      activeItems.delete(item.id);
    } else {
      activeItems.add(item.id);
    }
    this.floatingToolbarActiveItems.set(activeItems);

    // Update toolbar items with new active states
    this.floatingToolbarItems = this.floatingToolbarItems.map((i) => ({
      ...i,
      active: activeItems.has(i.id),
    }));
  }

  onFloatingToolbarPositionChange(position: { x: number; y: number }): void {
    // Position changed via dragging
  }

  // Static Toolbar Demo State
  staticToolbarItems: FloatingToolbarItem[] = [
    { id: 'home', icon: 'home', label: 'Home', tooltip: 'Go to home' },
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers', active: true },
    { id: 'filter', icon: 'filter', label: 'Filter', tooltip: 'Open filters', divider: true },
    { id: 'visibility', icon: 'visibility', label: 'Visibility', tooltip: 'Toggle visibility' },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Open settings' },
  ];

  staticToolbarDockPosition = signal<StaticToolbarDockPosition>('left');
  staticToolbarAlignment = signal<StaticToolbarAlignment>('start');
  staticToolbarCompact = signal(false);
  staticToolbarShowLabels = signal(false);
  staticToolbarVariant = signal<'white' | 'light-gray' | 'gray'>('light-gray');
  staticToolbarActiveItems = signal<Set<string>>(new Set(['layers']));

  onStaticToolbarItemClick(item: FloatingToolbarItem): void {
    const activeItems = new Set(this.staticToolbarActiveItems());
    if (activeItems.has(item.id)) {
      activeItems.delete(item.id);
    } else {
      activeItems.add(item.id);
    }
    this.staticToolbarActiveItems.set(activeItems);

    this.staticToolbarItems = this.staticToolbarItems.map((i) => ({
      ...i,
      active: activeItems.has(i.id),
    }));
  }

  // Docked Panel Container Demo State
  dockedPanelOpen = signal(false);
  dockedPanelPosition = signal<DockedPanelPosition>('right');
  dockedPanelSize = signal(300);

  dockedPanelToolbarItems: FloatingToolbarItem[] = [
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers' },
    { id: 'filter', icon: 'filter', label: 'Filter', tooltip: 'Open filters' },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Settings' },
  ];

  toggleDockedPanel(): void {
    this.dockedPanelOpen.set(!this.dockedPanelOpen());
  }

  onDockedPanelOpenChange(isOpen: boolean): void {
    this.dockedPanelOpen.set(isOpen);
  }

  onDockedPanelToolbarClick(item: FloatingToolbarItem): void {
    this.dockedPanelOpen.set(true);
  }

  // Get the correct toolbar position styling based on panel position
  getDockedToolbarPosition(): ToolbarPosition {
    switch (this.dockedPanelPosition()) {
      case 'left':
        return 'left-center'; // Toolbar on right of panel, rounded on right
      case 'right':
        return 'right-center'; // Toolbar on left of panel, rounded on left
      case 'top':
        return 'top-center'; // Toolbar below panel, rounded on bottom
      case 'bottom':
        return 'bottom-center'; // Toolbar above panel, rounded on top
      default:
        return 'right-center';
    }
  }

  // ── Fixed-Toolbar Docked Panel Demo State ──────────────────────────
  fixedDockedPanelOpen = signal(false);
  fixedDockedPanelPosition = signal<DockedPanelPosition>('left');
  fixedDockedPanelSize = signal(300);

  fixedDockedPanelToolbarItems: FloatingToolbarItem[] = [
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers' },
    { id: 'filter', icon: 'filter', label: 'Filter', tooltip: 'Open filters' },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Settings' },
  ];

  toggleFixedDockedPanel(): void {
    this.fixedDockedPanelOpen.set(!this.fixedDockedPanelOpen());
  }

  onFixedDockedPanelOpenChange(isOpen: boolean): void {
    this.fixedDockedPanelOpen.set(isOpen);
  }

  onFixedDockedToolbarClick(item: FloatingToolbarItem): void {
    this.fixedDockedPanelOpen.set(true);
  }

  getFixedDockedToolbarDockPosition(): StaticToolbarDockPosition {
    return this.fixedDockedPanelPosition();
  }
}
