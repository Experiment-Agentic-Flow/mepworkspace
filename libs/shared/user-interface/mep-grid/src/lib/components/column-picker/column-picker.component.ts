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

  onItemCheckChanged(item, e) {
    this.changeItemSelection(item, e);
  }

  private selectItem(item: ColumnPickerItem, parent: ColumnPickerItem, isAnyChildUnselected: boolean) {
    if (item.children) {
      item.children.forEach((currentItem) => {
        currentItem.isSelected = true;
        this.selectionChanged.emit({ selection: [currentItem] });
      });
    } else {
      parent.isIndeterminate = isAnyChildUnselected;
      parent.isSelected = !isAnyChildUnselected;
      this.selectionChanged.emit({ selection: [item, parent] });
    }
  }

  private deselectItem(
    item: ColumnPickerItem,
    parent: ColumnPickerItem,
    e: any,
    countOfParentsUnselected: number,
    allChildrenUnselected: number,
    isAnyChildUnselected: boolean
  ) {
    if (isAnyChildUnselected) {
      parent.isIndeterminate = true;
    }

    if (countOfParentsUnselected === this.items.length) {
      e.target.checked = item.isSelected = true;
      if (item.children.length > 0) {
        e.target.indeterminate = item.isIndeterminate = true;
      } else {
        e.target.indeterminate = item.isIndeterminate = false;
      }
      return;
    }

    if (item.children) {
      item.children.forEach((currentItem) => {
        currentItem.isSelected = false;
        this.selectionChanged.emit({ selection: [currentItem] });
      });
      return;
    }

    if (allChildrenUnselected === 0 && countOfParentsUnselected === this.items.length - 1) {
      e.target.checked = item.isSelected = true;
    } else if (allChildrenUnselected === 0) {
      parent.isSelected = false;
      parent.isIndeterminate = false;
      this.selectionChanged.emit({ selection: [parent] });
    }
  }

  private changeItemSelection(item: ColumnPickerItem, e: any) {
    item.isSelected = !item.isSelected;

    const parent = this.items.find((it) => it.key === item.parentKey);
    const countOfParentsUnselected = this.items.filter((x) => !x.isSelected).length;
    const countOfChildrenSelected = parent?.children?.filter((x) => x.isSelected).length;
    const isAnyChildUnselected = parent?.children?.some((x) => x.isSelected === false);

    item.isSelected
      ? this.selectItem(item, parent, isAnyChildUnselected)
      : this.deselectItem(item, parent, e, countOfParentsUnselected, countOfChildrenSelected, isAnyChildUnselected);

    this.selectionChanged.emit({ selection: [item] });
  }
}