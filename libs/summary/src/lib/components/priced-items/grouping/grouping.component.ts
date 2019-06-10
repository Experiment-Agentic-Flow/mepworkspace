import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit } from '@angular/core';



@Component({
  selector: 'mep-grouping',
  templateUrl: './grouping.component.html',
  styleUrls: ['./grouping.component.scss']
})
export class GroupingComponent implements OnInit, OnChanges {
  @Input() availableColumns: { name: string, dataField: string }[];
  @Input() selectedColumns: string[]=[];
  @Output() selectedColumnsChange: EventEmitter<string[]> = new EventEmitter<string[]>();

  groups: { column: string }[];

  ngOnInit(): void {
    this.groups = this.selectedColumns ? this.selectedColumns.map(c => ({ column: c })) : [];
    this.addUnselectedGroup();
  }

  clearAll() {
    this.groups = [];
    this.selectedColumns = [];
    this.selectedColumnsChange.emit([]);  
  }

  clearGroup(index) {
    this.groups.splice(index, 1);
    this.selectedColumns.splice(index, 1);
    this.selectedColumnsChange.emit(this.selectedColumns);
  }

  getColumns(index: number) {
    const previouslySelectedColumns = this.groups.slice(0, index).map(g => g.column);
    return this.availableColumns.filter(c => !previouslySelectedColumns.includes(c.dataField));
  }

  selectionChanged(index: number, selectedColumn: string) {
    this.groups[index].column = selectedColumn;
    this.groups = this.groups.slice(0, index + 1);

    this.selectedColumns[index] = this.groups[index].column;
    this.selectedColumnsChange.emit(this.groups.map(g => g.column));

    if(index === this.groups.length - 1) {
       this.addUnselectedGroup();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['selectedColumns']) {
      const change = changes['selectedColumns'];

      this.selectedColumns = change.currentValue === undefined ? []
        : change.currentValue.filter(col => this.availableColumns.find(availableColumn => availableColumn.dataField === col));
      this.groups = this.selectedColumns.map(column => ({ column }));

      // Some of the selected columns aren't in the availableColumn list.
      if(change.currentValue && this.selectedColumns.length !== change.currentValue.length) {
        this.selectedColumnsChange.emit(this.selectedColumns);
      }
    }

    if(changes['availableColumns']) {
      const change = changes['availableColumns'];
      this.groups = [];

      if(!change.firstChange) {
        this.selectedColumns = [];
        this.selectedColumnsChange.next([]);
      }
    }

    this.addUnselectedGroup();
  }

  private addUnselectedGroup() {
    if(this.availableColumns && this.availableColumns.length > this.groups.length) {
      this.groups.push({ column: undefined });
    }
  }
}
