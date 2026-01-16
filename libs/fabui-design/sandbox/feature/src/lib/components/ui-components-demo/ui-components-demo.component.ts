import { Component, signal, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
  ModusWcTextareaComponent,
  ModusWcCheckboxComponent,
  ModusWcRadioComponent,
  ModusWcNumberInputComponent,
  ModusWcDateComponent,
  ModusWcBadgeComponent,
  ModusWcProgressComponent,
  ModusWcAlertComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
  ModusWcSkeletonComponent,
  ModusWcTabsComponent,
  ModusWcChipComponent,
  ModusWcTooltipComponent,
  ModusWcModalComponent,
  ModusWcAccordionComponent,
  ModusWcCollapseComponent,
  ModusWcFloatingPanelComponent,
  SelectOption,
  Tab,
} from '@hcworkspace/fabui-design/ui-components';
import { 
  FilterPanelComponent, 
  FilterPanelConfig, 
  FilterChangeEvent,
  FilterSelectAllEvent,
  ActiveFilterChip,
  ResizableSidePanelComponent,
  SidePanelHeaderComponent,
  CardComponent
} from '@hcworkspace/fabui-design/shared/feature';
import { MiniSidenavComponent, NavItem } from '../mini-sidenav/mini-sidenav.component';
import { ProjectListStatsComponent } from 'libs/fabui-design/projects/feature/src/lib/components/project-list-stats/project-list-stats.component';

@Component({
  selector: 'fabui-ui-components-demo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcSwitchComponent,
    ModusWcTextareaComponent,
    ModusWcCheckboxComponent,
    ModusWcRadioComponent,
    ModusWcNumberInputComponent,
    ModusWcDateComponent,
    ModusWcBadgeComponent,
    ModusWcProgressComponent,
    ModusWcAlertComponent,
    ModusWcIconComponent,
    ModusWcLoaderComponent,
    ModusWcSkeletonComponent,
    ModusWcTabsComponent,
    ModusWcChipComponent,
    ModusWcTooltipComponent,
    ModusWcModalComponent,
    ModusWcAccordionComponent,
    ModusWcCollapseComponent,
    ModusWcFloatingPanelComponent,
    FilterPanelComponent,
    MiniSidenavComponent,
    ResizableSidePanelComponent,
    SidePanelHeaderComponent,
    CardComponent,
    ProjectListStatsComponent,
  ],
  templateUrl: './ui-components-demo.component.html',
  styleUrls: ['./ui-components-demo.component.scss'],
})
export class UiComponentsDemoComponent {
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
        { id: 'collapse', label: 'Collapse', icon: '' },
        { id: 'modal', label: 'Modal', icon: '' },
        { id: 'tooltip', label: 'Tooltip', icon: '' },
        { id: 'floating-panel', label: 'Floating Panel', icon: '' },
        { id: 'tag-badge', label: 'Tag Badge', icon: '' },
        { id: 'label-badge', label: 'Label Badge', icon: '' },
        { id: 'project-tag-badge', label: 'Project Tag Badge', icon: '' },
        { id: 'reactive-forms', label: 'Reactive Forms', icon: '' },
      ],
    },
    {
      id: 'molecules',
      label: 'Molecules',
      icon: 'widgets',
      children: [
        { id: 'side-panel-header', label: 'Side Panel Header', icon: '' },
        { id: 'resizable-side-panel', label: 'Resizable Side Panel', icon: '' },
        { id: 'floating-panel', label: 'Floating Panel', icon: '' },
        { id: 'stat-cards', label: 'Stat Cards', icon: '' },
        { id: 'mini-sidenav', label: 'Mini Sidenav', icon: '' },
        { id: 'filter-panel', label: 'Filter Panel', icon: '' },
        { id: 'card', label: 'Card', icon: '' },
      ],
    },
  ];

  // Component catalog for filtering
  components: Array<{ id: string; name: string; category: 'atom' | 'molecule' }> = [
    // Atoms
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
    { id: 'collapse', name: 'Collapse', category: 'atom' },
    { id: 'modal', name: 'Modal', category: 'atom' },
    { id: 'tooltip', name: 'Tooltip', category: 'atom' },
    { id: 'floating-panel', name: 'Floating Panel', category: 'atom' },
    { id: 'tag-badge', name: 'Tag Badge', category: 'atom' },
    { id: 'label-badge', name: 'Label Badge', category: 'atom' },
    { id: 'project-tag-badge', name: 'Project Tag Badge', category: 'atom' },
    { id: 'reactive-forms', name: 'Reactive Forms', category: 'atom' },
    // Molecules
    { id: 'side-panel-header', name: 'Side Panel Header', category: 'molecule' },
    { id: 'resizable-side-panel', name: 'Resizable Side Panel', category: 'molecule' },
    { id: 'stat-cards', name: 'Stat Cards', category: 'molecule' },
    { id: 'mini-sidenav', name: 'Mini Sidenav', category: 'molecule' },
    { id: 'filter-panel', name: 'Filter Panel', category: 'molecule' },
    { id: 'card', name: 'Card', category: 'molecule' },
  ];

  onComponentSectionChange(sectionId: string): void {
    this.activeComponentSection.set(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private getComponentCategory(componentId: string): 'atom' | 'molecule' | null {
    const component = this.components.find(c => c.id === componentId);
    return component ? component.category : null;
  }

  shouldShowCategoryHeader(category: 'atom' | 'molecule'): boolean {
    const activeSection = this.activeComponentSection();
    // Show header if category is selected OR if any component in that category is selected
    if (activeSection === category || activeSection === `${category}s`) {
      return true;
    }
    // Check if the active section is a component in this category
    const componentCategory = this.getComponentCategory(activeSection);
    return componentCategory !== null && componentCategory === category;
  }

  getCategoryComponentCount(category: 'atom' | 'molecule'): number {
    return this.components.filter(c => c.category === category).length;
  }

  isComponentVisible(componentId: string): boolean {
    const activeSection = this.activeComponentSection();
    const componentCategory = this.getComponentCategory(componentId);
    
    // If a category is selected, show all components in that category
    if (activeSection === 'atoms' || activeSection === 'molecules') {
      const targetCategory = activeSection === 'atoms' ? 'atom' : 'molecule';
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
  resizablePanelOpen = signal(false);
  resizablePanelLayout = signal<'top' | 'bottom' | 'left' | 'right'>('right');
  resizablePanelWidth = signal(500);
  resizablePanelHeight = signal(400);

  @ViewChild('demoModal') demoModal?: ModusWcModalComponent;
  @ViewChild('resizablePanel') resizablePanel?: ResizableSidePanelComponent;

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
    // #region agent log
    const compClass = this.constructor as any;
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ui-components-demo.component.ts:139',message:'UiComponentsDemoComponent constructor called',data:{className:compClass.name,hasStandalone:!!compClass.ɵcmp?.standalone,hasComponentDef:!!compClass.ɵcmp},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
  }

  onButtonClick() {
    this.buttonClickCount.update(count => count + 1);
  }

  onSwitchChange(event: CustomEvent) {
    this.switchChecked.set(event.detail.checked);
  }

  onStandaloneSwitchChange(event: CustomEvent) {
    this.standaloneSwitch.set(event.detail.checked);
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
          { value: 'support', label: 'Support', count: 8 }
        ],
        selectedValues: [],
        expanded: true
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
          { value: 'installed', label: 'Installed', count: 1 }
        ],
        selectedValues: [],
        expanded: true
      },
      {
        id: 'workPackage',
        title: 'Work Package',
        options: [
          { value: 'wp-001', label: 'Work Package 001', count: 15 },
          { value: 'wp-002', label: 'Work Package 002', count: 12 },
          { value: 'wp-003', label: 'Work Package 003', count: 8 },
          { value: '__unassigned__', label: 'Unassigned', count: 5 }
        ],
        selectedValues: [],
        unassignedValue: '__unassigned__',
        includeUnassigned: false,
        expanded: false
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
          { value: 'zone-2', label: 'Zone 2', count: 5 }
        ],
        selectedValues: [],
        expanded: false
      }
    ],
    showActiveFiltersBar: true,
    showMainSearch: true,
    mainSearchPlaceholder: 'Search filters...',
    chipColors: {
      'status': 'primary',
      'category': 'secondary',
      'workPackage': 'tertiary',
      'location': 'tertiary'
    },
    labelFormatters: {
      'status': (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
    }
  });

  onFilterChange(event: FilterChangeEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find(s => s.id === event.sectionId);
    if (section) {
      if (event.selected) {
        section.selectedValues = [...section.selectedValues, event.value];
      } else {
        section.selectedValues = section.selectedValues.filter(v => v !== event.value);
      }
      this.filterConfig.set({ ...config });
    }
  }

  onSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find(s => s.id === event.sectionId);
    if (section) {
      if (event.selectAll) {
        section.selectedValues = section.options.map(opt => opt.value);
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
      selected: false
    });
  }

  onClearAllFilters(): void {
    const config = this.filterConfig();
    config.sections.forEach(section => {
      section.selectedValues = [];
      section.includeUnassigned = false;
    });
    this.filterConfig.set({ ...config });
  }

  // Resizable Panel handlers
  onResizablePanelLayoutChange(layout: 'top' | 'bottom' | 'left' | 'right'): void {
    this.resizablePanelLayout.set(layout);
  }

  onResizablePanelResize(event: { width?: number; height?: number; layout: 'top' | 'bottom' | 'left' | 'right' }): void {
    if (event.width !== undefined) {
      this.resizablePanelWidth.set(event.width);
    }
    if (event.height !== undefined) {
      this.resizablePanelHeight.set(event.height);
    }
  }

  toggleResizablePanel(): void {
    this.resizablePanelOpen.update(open => !open);
  }

  onResizablePanelDetached(): void {
    // Update detached state when panel is detached
    this.resizablePanelIsDetached.set(true);
    // Close the panel when detached
    this.resizablePanelOpen.set(false);
  }

  onResizablePanelAttached(): void {
    // Update detached state when panel is attached
    this.resizablePanelIsDetached.set(false);
    // Reopen the panel when attached
    this.resizablePanelOpen.set(true);
  }

  // Side Panel Header actions
  sidePanelHeaderActions = [
    { icon: 'refresh', title: 'Refresh', action: () => this.onSidePanelRefresh() },
    { icon: 'close', title: 'Close', action: () => this.onSidePanelClose() }
  ];

  // Resizable Panel Header actions
  resizablePanelHeaderActions = [
    { 
      icon: 'window_dock_undock', 
      title: 'Open in new window', 
      action: () => this.detachResizablePanel(),
      show: () => !this.resizablePanelIsDetached()
    },
    { 
      icon: 'close_fullscreen', 
      title: 'Return to page', 
      action: () => this.attachResizablePanel(),
      show: () => this.resizablePanelIsDetached()
    },
    { icon: 'refresh', title: 'Refresh', action: () => alert('Panel refreshed') },
    { icon: 'close', title: 'Close', action: () => this.toggleResizablePanel() }
  ];

  resizablePanelIsDetached = signal(false);

  detachResizablePanel(): void {
    // Call detachPanel on the resizable-side-panel component
    if (this.resizablePanel) {
      (this.resizablePanel as any).detachPanel();
    }
  }

  attachResizablePanel(): void {
    // Call attachPanel on the resizable-side-panel component
    if (this.resizablePanel) {
      (this.resizablePanel as any).attachPanel();
    }
  }

  sidePanelHeaderActionsNoBadge = [
    { icon: 'settings', title: 'Settings', action: () => this.onSidePanelSettings() }
  ];

  onSidePanelRefresh(): void {
    alert('Refresh clicked');
  }

  onSidePanelClose(): void {
    alert('Close clicked');
  }

  onSidePanelSettings(): void {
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

  // Floating Panel Demo State
  floatingPanelOpen = signal(false);
  floatingPanelMode = signal<'floating' | 'docked'>('floating');
  floatingPanelPosition = signal<'top' | 'bottom' | 'left' | 'right'>('left');
  floatingPanelWidth = signal(400);
  floatingPanelHeight = signal(500);
  floatingPanelCollapsed = signal(false);

  toggleFloatingPanel(): void {
    this.floatingPanelOpen.set(!this.floatingPanelOpen());
  }

  onFloatingPanelClose(): void {
    this.floatingPanelOpen.set(false);
  }

  onFloatingPanelCollapse(collapsed: boolean): void {
    this.floatingPanelCollapsed.set(collapsed);
  }

  onFloatingPanelSizeChange(size: { width?: number; height?: number }): void {
    if (size.width) this.floatingPanelWidth.set(size.width);
    if (size.height) this.floatingPanelHeight.set(size.height);
  }

  floatingPanelHeaderActions = [
    { icon: 'close', title: 'Close', action: () => this.onFloatingPanelClose() }
  ];

  floatingPanelAllowDetach = signal(true); // Enable by default for demo
}
