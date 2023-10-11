import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'mep-content-list-item-container',
  templateUrl: './content-list-item-container.component.html',
  styleUrls: ['./content-list-item-container.component.scss'],
})
export class ContentListItemContainerComponent {
  @Output() isClosed: EventEmitter<boolean> = new EventEmitter();

  @Input() isOpen = false;

  onClose() {
    this.isOpen = false;
    this.isClosed.emit(true);
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.isOpen = false;
      this.isClosed.emit(true);
    }
  }
}
