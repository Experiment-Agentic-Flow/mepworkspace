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

  onItemCheckChange(item, e) {
    this.changeItemSelection(item, e);
  }

  private changeItemSelection(item: ColumnPickerItem, e: any) {
    item.isSelected = !item.isSelected;

    if (item.isSelected === false) {
      const countOfParentsUnselected = this.items.filter(x=>x.isSelected === false).length;
      if(countOfParentsUnselected === this.items.length) {
        e.target.checked = item.isSelected = true;
        return;
      } else {
        if (item.children) {
          item.children.forEach((currentItem) => {
            currentItem.isSelected = false;
            this.selectionChanged.emit({ selection: [currentItem] });
          });
        } else {
          const parent = this.items.find((it) => it.key === item.parentKey);
          const allChildrenUnselected = parent.children.filter(x => x.isSelected === true).length;

          if(allChildrenUnselected === 0) {
            parent.isSelected = false;

            this.selectionChanged.emit({ selection: [parent] });
          }

          item.isSelected = false;
        }
      }
    }

    if (item.isSelected === true) {
      if (item.children) {
        item.children.forEach((currentItem) => {
          currentItem.isSelected = true;
          this.selectionChanged.emit({ selection: [currentItem] });
        });
      } else {
        item.isSelected = true;
      }
    }

    this.selectionChanged.emit({ selection: [item] });
  }
}
