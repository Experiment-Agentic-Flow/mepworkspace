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
    let count = 0;

    const countSelectedItems = (items: ColumnPickerItem[]) => {
      for (const item of items) {
        if (item.children?.length > 0) {
          count += item.children.filter((child) => child.isSelected || child.key === selectedItem.key).length;
        } else {
          count += item.isSelected || item.key === selectedItem.key ? 1 : 0;
        }
      }
    };

    countSelectedItems(this.items);
    return count === 1;
  }

  private changeItemSelection(item: ColumnPickerItem) {
    item.isSelected = !item.isSelected;

    const updateSelection = (items: ColumnPickerItem[]) => {
      items.forEach((currentItem) => {
        currentItem.isSelected = item.isSelected;
        this.selectionChanged.emit({ selection: [currentItem] });

        if (currentItem.children?.length > 0) {
          updateSelection(currentItem.children);
        }
      });
    };

    if (item.parentKey && item.isSelected) {
      const parent = this.items.find((it) => it.key === item.parentKey);
      parent.isSelected = item.isSelected;
      this.selectionChanged.emit({ selection: [parent] });
    }

    if (item.children?.length > 0) {
      updateSelection(item.children);
    }

    this.selectionChanged.emit({ selection: [item] });
  }
}
