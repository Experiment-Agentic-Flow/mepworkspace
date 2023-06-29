import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import { DrawingsSelectionGridConfig } from './configuration/drawings-selection-grid.config';
import { DrawingsSelectionGridColumnDefinition } from './configuration/drawings-selection-grid-column-definition';

@Component({
  selector: 'mep-drawings-selection-grid',
  templateUrl: './drawings-selection-grid.component.html',
  styleUrls: ['./drawings-selection-grid.component.scss'],
  providers: [DrawingsSelectionGridColumnDefinition, DrawingsSelectionGridConfig],
})
export class DrawingsSelectionGridComponent implements AfterViewInit, OnChanges {
  @Input() drawingImages: DrawingImage[];
  @Input() selectedDrawingImages: DrawingImage[];

  @Output() drawingImagesSelected = new EventEmitter<DrawingImage[]>();

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(private gridConfig: DrawingsSelectionGridConfig) {
    this.configureGridOptions();
  }

  ngAfterViewInit(): void {
    this.selectRow();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.drawingImages?.previousValue !== changes.drawingImages?.currentValue) {
      this.gridOptions.dataSource = this.drawingImages;
    }

    if (changes.selectedDrawingImages?.previousValue !== changes.selectedDrawingImages?.currentValue) {
      this.selectRow();
    }
  }

  private selectRow() {
    if (this.mepGrid.dxGrid) {
      if (this.selectedDrawingImages.length > 0) {
        this.mepGrid.dxGrid.instance.selectRows(
          this.selectedDrawingImages.map((image) => image.id),
          true
        );
      } else {
        this.mepGrid.dxGrid.instance.clearSelection();
      }
    }
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '100%';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = true;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.onSelectionChanged = this.onSelectionChanges.bind(this);
  }

  private onSelectionChanges(e: { selectedRowsData: DrawingImage[] }) {
    this.drawingImagesSelected.emit(e.selectedRowsData);
  }
}
