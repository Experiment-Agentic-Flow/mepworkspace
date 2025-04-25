import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-manage-property-container',
  templateUrl: './manage-property-container.component.html',
  styleUrls: ['./manage-property-container.component.scss'],
  standalone: false
})
export class ManagePropertyContainerComponent implements OnInit, OnChanges {
  // Input properties from parent
  @Input() activeColumnsList: PropertyInfo[] = [];
  @Input() inactiveColumnsList: PropertyInfo[] = [];

  // Output events to parent
  @Output() managePropertyPopupClosed = new EventEmitter<void>();
  @Output() columnConfigApplied = new EventEmitter<{
    activeColumnList: PropertyInfo[];
  }>();

  // Internal working copies of data to avoid mutating inputs directly
  workingActiveList: PropertyInfo[] = [];
  workingInactiveList: PropertyInfo[] = [];
  
  fixedActiveColumnsList: PropertyInfo[] = [];
  draggableActiveColumnsList: PropertyInfo[] = [];
  readonly fixedColumns = ['itemType', 'itemDescription'];

  constructor() {}

  ngOnInit() {
    this.initializeWorkingLists();
  }

  ngOnChanges(changes: SimpleChanges) {
    // Reinitialize working lists when input properties change
    if (changes.activeColumnsList || changes.inactiveColumnsList) {
      this.initializeWorkingLists();
    }
  }

  private initializeWorkingLists() {
    // Create deep copies to avoid modifying the original arrays
    this.workingActiveList = this.activeColumnsList ? [...this.activeColumnsList] : [];
    this.workingInactiveList = this.inactiveColumnsList ? [...this.inactiveColumnsList] : [];
    
    // Categorize the active columns
    this.categorizeLists();
  }

  private categorizeLists() {
    if (this.workingActiveList.length > 0) {
      this.fixedActiveColumnsList = this.workingActiveList.filter(col => 
        this.fixedColumns.includes(col.id)
      );
      
      this.draggableActiveColumnsList = this.workingActiveList.filter(col => 
        !this.fixedColumns.includes(col.id)
      );
    }
  }

  closeManagePropertyPopup() {
    this.managePropertyPopupClosed.emit();
  }

  activateColumn(columnName: string) {
    const columnIndex = this.workingInactiveList.findIndex(col => col.id === columnName);
    
    if (columnIndex !== -1) {
      const [movedColumn] = this.workingInactiveList.splice(columnIndex, 1);
      this.workingActiveList.push(movedColumn);
      
      // Recategorize column into fixed or draggable
      if (this.fixedColumns.includes(columnName)) {
        this.fixedActiveColumnsList.push(movedColumn);
      } else {
        this.draggableActiveColumnsList.push(movedColumn);
      }
    }
  }

  deactivateColumn(columnName: string) {
    // Prevent deactivating if only one column remains
    if (this.workingActiveList.length <= 1) {
      return;
    }
    
    const columnIndex = this.workingActiveList.findIndex(col => col.id === columnName);
    
    if (columnIndex !== -1) {
      const [movedColumn] = this.workingActiveList.splice(columnIndex, 1);
      this.workingInactiveList.push(movedColumn);
      
      // Remove from categorized lists
      this.removeFromCategoryList(columnName);
    }
  }

  removeFromCategoryList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      const index = this.fixedActiveColumnsList.findIndex(col => col.id === columnName);
      if (index !== -1) {
        this.fixedActiveColumnsList.splice(index, 1);
      }
    } else {
      const index = this.draggableActiveColumnsList.findIndex(col => col.id === columnName);
      if (index !== -1) {
        this.draggableActiveColumnsList.splice(index, 1);
      }
    }
  }

  applyColumnChanges() {
    this.columnConfigApplied.emit({
      activeColumnList: [...this.workingActiveList]
    });
  }

  updateColumnOrder(columns: PropertyInfo[]) {
    // Update the working active list with the new order
    this.workingActiveList = [...this.fixedActiveColumnsList, ...columns];
    // Update the draggable list to match the new order
    this.draggableActiveColumnsList = [...columns];
  }

  handleColumnVisibilityChange(property: PropertyInfo) {
    // Update visibility in both lists for consistency
    const activeColumn = this.workingActiveList.find(col => col.id === property.id);
    if (activeColumn) {
      activeColumn.isHidden = property.isHidden;
    }
    
    const dragColumn = this.draggableActiveColumnsList.find(col => col.id === property.id);
    if (dragColumn) {
      dragColumn.isHidden = property.isHidden;
    }
    
    const fixedColumn = this.fixedActiveColumnsList.find(col => col.id === property.id);
    if (fixedColumn) {
      fixedColumn.isHidden = property.isHidden;
    }
  }
}

