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
  SelectOption,
  Tab,
} from '@hcworkspace/fabui-design/ui-components';
import { 
  FilterPanelComponent, 
  FilterPanelConfig, 
  FilterChangeEvent,
  FilterSelectAllEvent,
  ActiveFilterChip
} from '@hcworkspace/fabui-design/shared/feature';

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
    FilterPanelComponent,
  ],
  templateUrl: './ui-components-demo.component.html',
  styleUrls: ['./ui-components-demo.component.scss'],
})
export class UiComponentsDemoComponent {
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

  @ViewChild('demoModal') demoModal?: ModusWcModalComponent;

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

  constructor(private fb: FormBuilder) {}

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
}
