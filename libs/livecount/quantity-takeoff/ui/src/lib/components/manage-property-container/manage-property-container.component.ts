import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { TranslocoService } from '@ngneat/transloco'; // Ensure Transloco is imported

@Component({
  selector: 'mep-manage-property-container',
  templateUrl: './manage-property-container.component.html',
  styleUrls: ['./manage-property-container.component.scss'],
  standalone: false
})
export class ManagePropertyContainerComponent implements OnInit {
  @Input() activeColumnsList: PropertyInfo[] = [];
  @Input() inactiveColumnsList: PropertyInfo[] = [];

  @Output() managePropertyPanelClosed = new EventEmitter<void>();
  @Output() managePropertyApplyChanges = new EventEmitter<{
    activeColumnList: PropertyInfo[];
  }>();

  reorderedColumn: string[] = [];
  fixedActiveColumnsList: PropertyInfo[] = [];
  draggableActiveColumnsList: PropertyInfo[] = [];
  fixedColumns = ['Item Type', 'Item Description'];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    if (this.activeColumnsList.length > 0) {
      this.fixedActiveColumnsList = this.activeColumnsList.filter((col) => this.fixedColumns.includes(col.name));
      this.draggableActiveColumnsList = this.activeColumnsList.filter(
        (col) => this.fixedColumns.indexOf(col.name) === -1
      );
    }
  }

  onCancelButtonClick() {
    this.managePropertyPanelClosed.emit();
  }

  addColumnNameToActiveList(columnName: string) {
    let columnIndex = this.inactiveColumnsList?.findIndex((col) => col.name === columnName);
    let activeItem = this.inactiveColumnsList.splice(columnIndex, 1);
    this.activeColumnsList.push(activeItem[0]);
    this.addColumnsToFixedAndDraggableList(columnName);
  }

  addColumnNameToInactiveList(columnName: string) {
    if (this.activeColumnsList.length > 1) {
      this.removeColumnNameFromOtherActiveList(columnName);
      let columnIndex = this.activeColumnsList?.findIndex((col) => col.name === columnName);
      let inactiveItem = this.activeColumnsList.splice(columnIndex, 1);
      this.inactiveColumnsList.push(inactiveItem[0]);
    }
  }

  addColumnsToFixedAndDraggableList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.push(this.activeColumnsList.find((col) => col.name === columnName));
    } else {
      this.draggableActiveColumnsList.push(this.activeColumnsList.find((col) => col.name === columnName));
    }
  }

  removeColumnNameFromOtherActiveList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.splice(
        this.fixedActiveColumnsList?.findIndex((col) => col.name === columnName),
        1
      );
    } else {
      this.draggableActiveColumnsList.splice(
        this.draggableActiveColumnsList?.findIndex((col) => col.name === columnName),
        1
      );
    }
  }

  onApplyChanges() {
    this.managePropertyApplyChanges.emit({
      activeColumnList: [...this.activeColumnsList],
    });
    this.managePropertyPanelClosed.emit();
  }

  reorderedColumnDetails(details: { List: PropertyInfo[] }) {
    this.activeColumnsList = [...this.fixedActiveColumnsList, ...details.List];
  }

  onHideColumn(property: PropertyInfo) {
    console.log('Hide checkbox clicked b4------', property, this.activeColumnsList);
    this.activeColumnsList.find((col) => col.name === property.name).isHidden = property.isHidden;
    console.log('Hide checkbox clicked', property, this.activeColumnsList);
  }

}

