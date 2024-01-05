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

    const parent = this.items.find((it) => it.key === item.parentKey);
    const countOfParentsUnselected = this.items.filter(x => !x.isSelected).length;
    const allChildrenUnselected = parent?.children?.filter(x => x.isSelected).length;

    switch (true) {
      case item.isSelected:
        if (item.children) {
          item.children.forEach((currentItem) => {
            currentItem.isSelected = true;
            this.selectionChanged.emit({ selection: [currentItem] });
          });
        } else {
          parent.isSelected = true;
          this.selectionChanged.emit({ selection: [item, parent] });
        }
        break;

      case !item.isSelected:
        if (countOfParentsUnselected === this.items.length) {
          e.target.checked = item.isSelected = true;
        } else {
          if (item.children) {
            item.children.forEach((currentItem) => {
              currentItem.isSelected = false;
              this.selectionChanged.emit({ selection: [currentItem] });
            });
          } else {
            switch (true) {
              case allChildrenUnselected === 0 && countOfParentsUnselected === this.items.length - 1:
                e.target.checked = item.isSelected = true;
                break;
              case allChildrenUnselected === 0:
                parent.isSelected = false;
                this.selectionChanged.emit({ selection: [parent] });
                break;
            }
          }
        }
        break;
    }

    this.selectionChanged.emit({ selection: [item] });
  }
}
