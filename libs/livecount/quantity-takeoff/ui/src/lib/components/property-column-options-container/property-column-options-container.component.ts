import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco'; // Ensure Transloco is imported
import { DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-property-column-options-container',
  templateUrl: './property-column-options-container.component.html',
  styleUrls: ['./property-column-options-container.component.scss'],
  standalone: false
})
export class PropertyColumnOptionsContainerComponent implements OnInit {
  @Input() activeColumnsList: { id: string; text: string }[] = [];
  @Input() inactiveColumnsList: { id: string; text: string }[] = [];

  @Output() propertyColumnOptionsPanelClosed = new EventEmitter<void>();
  @Output() propertyColumnOptionsApplyChanges = new EventEmitter<{
    activeList: { id: string; text: string }[];
  }>();

  reorderedColumn: string[] = [];
  fixedActiveColumnsList: { id: string; text: string }[] = [];
  draggableActiveColumnsList: { id: string; text: string }[] = [];
  fixedColumns = ['Item Type', 'Item Description'];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    if (this.activeColumnsList.length > 0) {
      this.fixedActiveColumnsList = this.activeColumnsList.filter((col) => this.fixedColumns.includes(col.text));
      this.draggableActiveColumnsList = this.activeColumnsList.filter(
        (col) => this.fixedColumns.indexOf(col.text) === -1
      );
    }
  }

  onCancelButtonClick() {
    this.propertyColumnOptionsPanelClosed.emit();
  }

  addColumnNameToActiveList(columnName: string) {
    let columnIndex = this.inactiveColumnsList?.findIndex((col) => col.text === columnName);
    let activeItem = this.inactiveColumnsList.splice(columnIndex, 1);
    this.activeColumnsList.push(activeItem[0]);
    this.addColumnsToFixedAndDraggableList(columnName);
  }

  addColumnNameToInactiveList(columnName: string) {
    if (this.activeColumnsList.length > 1) {
      this.removeColumnNameFromOtherActiveList(columnName);
      let columnIndex = this.activeColumnsList?.findIndex((col) => col.text === columnName);
      let inactiveItem = this.activeColumnsList.splice(columnIndex, 1);
      this.inactiveColumnsList.push(inactiveItem[0]);
    }
  }

  addColumnsToFixedAndDraggableList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.push(this.activeColumnsList.find((col) => col.text === columnName));
    } else {
      this.draggableActiveColumnsList.push(this.activeColumnsList.find((col) => col.text === columnName));
    }
  }

  removeColumnNameFromOtherActiveList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.splice(
        this.fixedActiveColumnsList?.findIndex((col) => col.text === columnName),
        1
      );
    } else {
      this.draggableActiveColumnsList.splice(
        this.draggableActiveColumnsList?.findIndex((col) => col.text === columnName),
        1
      );
    }
  }

  onApplyChanges() {
    this.propertyColumnOptionsApplyChanges.emit({
      activeList: [...this.activeColumnsList],
    });
    this.propertyColumnOptionsPanelClosed.emit();
  }

  reorderedColumnDetails(details: { List: { id: string; text: string }[] }) {
    this.activeColumnsList = [...this.fixedActiveColumnsList, ...details.List];
  }

}

