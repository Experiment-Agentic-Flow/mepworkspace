import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-compare-drawings-list',
  templateUrl: './compare-drawings-list.component.html',
  styleUrls: ['./compare-drawings-list.component.scss']
})
export class CompareDrawingsListComponent implements OnInit {

  @ViewChild(DxDataGridComponent, { static: false }) grid: DxDataGridComponent;

  @Input() list: Drawing[];

  @Output() drawingSelectedForComparison = new EventEmitter<boolean>()

  constructor() { }

  ngOnInit(): void { }

  onRowPrepared(e) {
    this.grid.instance.deselectAll();
    if (e.rowType === 'data') {
      if (!e.data?.scale || e.data?.hasAnnotations) {
        e.rowElement.classList.add('disable-data-row');
      }
    }
  }

  onSelectionChanged(e) {
    if (e.selectedRowKeys.length > 0) {
      this.drawingSelectedForComparison.emit(true);
    }
  }
}
