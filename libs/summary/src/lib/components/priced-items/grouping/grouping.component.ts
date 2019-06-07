import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { ThrowStmt } from '@angular/compiler';

@Component({
  selector: 'mep-grouping',
  templateUrl: './grouping.component.html',
  styleUrls: ['./grouping.component.scss']
})
export class GroupingComponent implements OnChanges {
  @Input() availableColumns: { name: string, dataField: string }[];
  @Input() selectedColumns: string[];
  @Output() selectedColumnsChange: EventEmitter<string[]> = new EventEmitter<string[]>();

  groups: { column: string }[] = [];

  clear() {
    this.groups = [];
    this.selectedColumns = [];
    this.selectedColumnsChange.emit([]);  
  }

  addGroup() {
    this.groups.push({ column: undefined });
  }

  getColumns(index: number) {
    const previouslySelectedColumns = this.groups.slice(0, index).map(g => g.column);
    return this.availableColumns.filter(c => !previouslySelectedColumns.includes(c.dataField));
  }

  selectionChanged(index: number, selectedColumn: string) {
    this.groups[index].column = selectedColumn;
    this.groups = this.groups.slice(0, index + 1);
    this.selectedColumnsChange.emit(this.groups.map(g => g.column));
  }

  isAddingGroupAllowed() {
    return (this.groups.length == 0 || this.groups[this.groups.length - 1].column !== undefined)
      && this.availableColumns !== undefined && this.groups.length < this.availableColumns.length;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['selectedColumns']) {
      this.selectedColumns = changes['selectedColumns'].currentValue == undefined ? []
        : changes['selectedColumns'].currentValue.filter(col => this.availableColumns.find(availableColumn => availableColumn.dataField === col));
      this.groups = this.selectedColumns.map(column => ({ column }));

      if(changes['selectedColumns'].currentValue && this.selectedColumns.length != changes['selectedColumns'].currentValue.length) {
        this.selectedColumnsChange.emit(this.selectedColumns);
      }
    }

    if(changes['availableColumns'] && !changes['availableColumns'].firstChange) {
      this.selectedColumns = this.groups = [];
      this.selectedColumnsChange.next([]);
    }
  }
}
