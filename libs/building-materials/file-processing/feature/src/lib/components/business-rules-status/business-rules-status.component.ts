import { Component, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-business-rules-status',
  imports: [ModusWcIcon],
  templateUrl: './business-rules-status.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './business-rules-status.component.scss',
})
export class BusinessRulesStatusComponent {
  readonly pendingCount = input.required<number>();
  readonly pendingFields = input<string[]>([]);

  readonly isPopupOpen = signal(false);

  showPopup(): void {
    this.isPopupOpen.set(true);
  }

  hidePopup(): void {
    this.isPopupOpen.set(false);
  }
}
