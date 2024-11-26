import { Component, input } from '@angular/core';

@Component({
  selector: 'mep-items-notification-card',
  templateUrl: './items-notification-card.component.html',
  styleUrls: ['./items-notification-card.component.scss'],
})
export class ItemsNotificationCardComponent {
  numberOfSanitizedItems = input(0);

  get sanitizedItemsCount(): number {
    return this.numberOfSanitizedItems();
  }
}
