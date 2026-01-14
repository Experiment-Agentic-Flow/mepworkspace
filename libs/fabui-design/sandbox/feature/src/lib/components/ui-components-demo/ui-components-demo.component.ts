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
}
