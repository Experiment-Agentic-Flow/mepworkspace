import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';

@Component({
  selector: 'mep-manage-property-container',
  templateUrl: './manage-property-container.component.html',
  styleUrls: ['./manage-property-container.component.scss'],
  standalone: false,
})
export class ManagePropertyContainerComponent implements OnInit {
  @Input() activeColumnsList: PropertyInfo[] = [];
  @Input() inactiveColumnsList: PropertyInfo[] = [];

  @Output() managePropertyPopupClosed = new EventEmitter<void>();
  @Output() columnConfigApplied = new EventEmitter<PropertyInfo[]>();

  fixedActiveColumnsList: PropertyInfo[] = [];
  draggableActiveColumnsList: PropertyInfo[] = [];
  fixedColumns = ['itemType', 'itemDescription'];
  modelIdNameList: { id: string; name: string; selected: boolean }[];
  originalInactiveColumnsList: PropertyInfo[];

  constructor(private modelsFacade: ModelsFacade) {}

  ngOnInit() {
    this.originalInactiveColumnsList = [...this.inactiveColumnsList];
    if (this.activeColumnsList.length > 0) {
      this.fixedActiveColumnsList = this.activeColumnsList.filter((col) => this.fixedColumns.includes(col.id));
      this.draggableActiveColumnsList = this.activeColumnsList.filter(
        (col) => this.fixedColumns.indexOf(col.id) === -1
      );
    }

    this.modelsFacade.models$.subscribe((models) => {
      let modelsList = models.map((model) => {
        model = { ...model };
        return model;
      });
      this.modelIdNameList = modelsList.map((model) => ({
        id: model.id,
        name: model.name,
        selected: true,
      }));
    });
  }

  closeManagePropertyPopup() {
    this.managePropertyPopupClosed.emit();
  }

  activateColumn(columnName: string) {
    let columnIndex = this.inactiveColumnsList?.findIndex((col) => col.id === columnName);
    let activeItem = this.inactiveColumnsList.splice(columnIndex, 1);
    this.activeColumnsList.push(activeItem[0]);
    this.categorizeActiveColumn(columnName);
  }

  deactivateColumn(columnName: string) {
    // Check if the active column list has more than one column before allowing deactivation
    // This prevents the user from deactivating all columns, which could lead to an empty table
    if (this.activeColumnsList.length > 1) {
      this.removeFromCategoryList(columnName);
      let columnIndex = this.activeColumnsList?.findIndex((col) => col.id === columnName);
      let inactiveItem = this.activeColumnsList.splice(columnIndex, 1);
      this.inactiveColumnsList.push(inactiveItem[0]);
    }
  }

  private categorizeActiveColumn(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.push(this.activeColumnsList.find((col) => col.id === columnName));
    } else {
      this.draggableActiveColumnsList.push(this.activeColumnsList.find((col) => col.id === columnName));
    }
  }

  private removeFromCategoryList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList.splice(
        this.fixedActiveColumnsList?.findIndex((col) => col.id === columnName),
        1
      );
    } else {
      this.draggableActiveColumnsList.splice(
        this.draggableActiveColumnsList?.findIndex((col) => col.id === columnName),
        1
      );
    }
  }
  
  applyColumnChanges() {
    this.columnConfigApplied.emit([...this.activeColumnsList]);
  }

  updateColumnOrder(columns: PropertyInfo[]) {
    this.activeColumnsList = [...this.fixedActiveColumnsList, ...columns];
  }

  toggleColumnVisibility(property: PropertyInfo) {
    this.activeColumnsList.find((col) => col.name === property.name).isHidden = property.isHidden;
  }

  filterInactiveColumnsBySelectedModels(models) {
    const selectedModelIds = new Set(models.map((model) => model.id));
    this.inactiveColumnsList = this.originalInactiveColumnsList.filter((col) => selectedModelIds.has(col.modelId));
  }
}
