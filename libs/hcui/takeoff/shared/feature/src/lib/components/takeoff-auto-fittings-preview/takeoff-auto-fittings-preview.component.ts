import { Component, OnInit } from '@angular/core';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';

@Component({
  selector: 'mep-takeoff-auto-fittings-preview',
  templateUrl: './takeoff-auto-fittings-preview.component.html',
  styleUrls: ['./takeoff-auto-fittings-preview.component.scss'],
  providers: [TakeoffAutoFittingsGridColumnDefinition],
})
export class TakeoffAutoFittingsPreviewComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(private columnDefinitions: TakeoffAutoFittingsGridColumnDefinition) {}

  ngOnInit(): void {
    this.gridOptions = createGridOptions({
      columns: [this.columnDefinitions.description, this.columnDefinitions.size, this.columnDefinitions.quantity],
      allowColumnResizing: true,
      allowColumnReordering: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });
  }
}
