import { Component, EventEmitter, input, Output } from '@angular/core';
import { ContextFacade } from '@hcworkspace/shared/content/list-management/data-access';

@Component({
  selector: 'mep-items-notification-card',
  templateUrl: './items-notification-card.component.html',
  styleUrls: ['./items-notification-card.component.scss'],
})
export class ItemsNotificationCardComponent {
  numberOfSanitizedItems = input(0);
  @Output() viewSanitizedItemsClicked = new EventEmitter<void>();

  constructor(private contextFacade: ContextFacade) {}

  get sanitizedItemsCount(): number {
    return this.numberOfSanitizedItems();
  }

  onViewSanitizedItemsClicked() {
    this.viewSanitizedItemsClicked.emit();
  }
}
