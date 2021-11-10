import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ColumnPickerItem } from './column-picker-item.model';

@Component({
  selector: 'mep-grid-column-picker',
  templateUrl: './column-picker.component.html',
  styleUrls: ['./column-picker.component.scss'],
})
export class MEPColumnPickerComponent implements OnInit {
  @Input() maxHeight: string;
  @Input() items: ColumnPickerItem[] = [];
  @Output() selectionChanged = new EventEmitter<any>();
  

  constructor() {}

  ngOnInit(): void {}

  onItemClicked(item: ColumnPickerItem) {
    if (this.isLastSelectedItem(item)) {
      return;
    }
    this.changeItemSelection(item);
  }

  onItemCheckChange(item, e) {
    if (this.isLastSelectedItem(item) && !e.target.checked) {
      e.target.checked = true;
    }
  }

  private isLastSelectedItem(selectedItem: ColumnPickerItem) {
    return this.items.filter((item) => item.isSelected || item.key === selectedItem.key).length === 1;
  }

  private changeItemSelection(item: ColumnPickerItem) {
    item.isSelected = !item.isSelected;
    this.selectionChanged.emit({ selection: [item] });
  }
}
