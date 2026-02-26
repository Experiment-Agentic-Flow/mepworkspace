import { Component, HostListener, ElementRef, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcCheckboxComponent, ModusWcSwitchComponent, ModusWcInputLabelComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

interface NotificationEvent {
  id: string;
  name: string;
  description: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

interface DigestSettings {
  frequency: 'never' | 'daily' | 'weekly' | 'monthly';
  time?: string;
  dayOfWeek?: string;
}

@Component({
  selector: 'fabui-notifications-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcCheckboxComponent,
    ModusWcSwitchComponent,
    ModusWcInputLabelComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './notifications-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
})
export class NotificationsSectionComponent {
  private elementRef = inject(ElementRef);

  // Inputs from parent
  readonly notificationEvents = input.required<NotificationEvent[]>();
  readonly digestSettings = input.required<DigestSettings>();
  readonly showDigestFrequencyDropdown = input<boolean>(false);

  // Outputs to parent
  readonly emailNotificationToggled = output<string>();
  readonly inAppNotificationToggled = output<string>();
  readonly digestFrequencyDropdownToggle = output<void>();
  readonly digestFrequencySelected = output<'never' | 'daily' | 'weekly' | 'monthly'>();
  readonly digestTimeChange = output<string>();
  readonly digestDayOfWeekChange = output<string>();

  // Computed digest frequency label
  readonly digestFrequencyLabel = input<string>('');

  // Click outside handler for digest dropdown
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const digestDropdown = this.elementRef.nativeElement.querySelector('.custom-dropdown');
    const clickedInside = digestDropdown && digestDropdown.contains(target);
    const clickedTrigger = target.closest('.filter-dropdown-trigger');

    if (!clickedInside && !clickedTrigger && this.showDigestFrequencyDropdown()) {
      // Emit to parent to close dropdown
    }
  }

  // Event handlers
  onEmailNotificationToggle(eventId: string): void {
    this.emailNotificationToggled.emit(eventId);
  }

  onInAppNotificationToggle(eventId: string): void {
    this.inAppNotificationToggled.emit(eventId);
  }

  onDigestFrequencyToggle(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.digestFrequencyDropdownToggle.emit();
  }

  onDigestFrequencySelect(frequency: 'never' | 'daily' | 'weekly' | 'monthly'): void {
    this.digestFrequencySelected.emit(frequency);
  }

  onDigestTimeChange(event: any): void {
    const value = event.detail?.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.digestTimeChange.emit(value);
  }

  onDigestDayOfWeekChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.digestDayOfWeekChange.emit(value);
  }
}
