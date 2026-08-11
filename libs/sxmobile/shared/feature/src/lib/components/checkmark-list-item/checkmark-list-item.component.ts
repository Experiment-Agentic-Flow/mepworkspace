import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-checkmark-list-item',
  templateUrl: './checkmark-list-item.component.html',
  styleUrl: './checkmark-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CheckmarkListItemComponent<T> {
  @Input() item: T;
  @Input() selectedItem: T;
  @Input() displayText: string;
  @Output() itemSelected = new EventEmitter<T>();

  onItemSelect() {
    this.itemSelected.emit(this.item);
  }
}
