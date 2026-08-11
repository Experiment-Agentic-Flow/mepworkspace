import { Component, EventEmitter, input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-sanitized-items-notification',
  templateUrl: './sanitized-items-notification.component.html',
  styleUrls: ['./sanitized-items-notification.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SanitizedItemsNotificationComponent {
  numberOfSanitizedItems = input(0);
  @Output() viewClicked = new EventEmitter<void>();
  @Output() acceptAllClicked = new EventEmitter<void>();

  get sanitizedItemsCount(): number {
    return this.numberOfSanitizedItems();
  }

  onAcceptAllClicked() {
    this.acceptAllClicked.emit();
  }

  onViewClicked() {
    this.viewClicked.emit();
  }
}
