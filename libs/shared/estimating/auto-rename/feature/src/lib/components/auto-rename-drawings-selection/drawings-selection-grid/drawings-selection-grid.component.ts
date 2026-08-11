import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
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
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingsSelectionGridComponent implements OnInit, OnChanges {
  @Input() drawingImages: DrawingImage[];
  @Input() selectedDrawingImageKeys: string[];

  @Output() drawingImagesSelected = new EventEmitter<string[]>();

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(private gridConfig: DrawingsSelectionGridConfig) {}

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!!this.gridOptions && changes.drawingImages?.previousValue !== changes.drawingImages?.currentValue) {
      this.gridOptions.dataSource = this.drawingImages;
    }
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawingImages;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.height = '100%';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = true;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selectedRowKeys = this.selectedDrawingImageKeys;
    this.gridOptions.showColumnLines = false;
    this.gridOptions.onSelectionChanged = this.onSelectionChanges.bind(this);
  }

  private onSelectionChanges(e: { selectedRowKeys: string[] }) {
    this.drawingImagesSelected.emit(e.selectedRowKeys);
  }
}
