import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-grouping',
  templateUrl: './grouping.component.html',
  styleUrls: ['./grouping.component.scss']
})
export class GroupingComponent implements OnChanges {
  constructor() { }

  @Input() availableColumns: string[] = ['one', 'two', 'three'];
  @Input() selectedColumns: string[];
  @Output() selectedColumnsChanged: EventEmitter<string[]> = new EventEmitter<string[]>();

  groups: { column: string }[] = [];

  addGroup() {
    this.groups.push({ column: undefined });
  }

  getColumns(index: number) {
    const previouslySelectedColumns = this.groups.slice(0, index).map(g => g.column);
    return this.availableColumns.filter(c => !previouslySelectedColumns.includes(c));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['selectedColumns']) {

    }
  }
}
