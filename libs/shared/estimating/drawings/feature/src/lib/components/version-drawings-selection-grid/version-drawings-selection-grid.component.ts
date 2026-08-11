import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChange,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { VersionDrawingsSelectionGridColumnDefinition } from './configuration/version-drawings-selection-grid-column-definition';
import { VersionDrawingsSelectionGridConfig } from './configuration/version-drawings-selection-grid.config';

@Component({
  selector: 'mep-version-drawings-selection-grid',
  imports: [SharedUserInterfaceMepGridModule, TranslocoDirective],
  templateUrl: './version-drawings-selection-grid.component.html',
  styleUrls: ['./version-drawings-selection-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [VersionDrawingsSelectionGridColumnDefinition, VersionDrawingsSelectionGridConfig],
})
export class VersionDrawingsSelectionGridComponent implements OnInit, OnChanges {
  @Input() drawings: Drawing[];
  @Input() initiallySelected: Drawing;
  @Output() drawingSelected = new EventEmitter<Drawing>();

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: VersionDrawingsSelectionGridConfig,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    let change = changes.drawings as SimpleChange;
    if (this.gridOptions && change && change.previousValue !== change.currentValue) {
      this.gridOptions.dataSource = this.drawings;
    }

    change = changes.initiallySelected as SimpleChange;
    if (this.gridOptions && change && change.previousValue !== change.currentValue) {
      const drawing = change.currentValue as Drawing;
      if (drawing) {
        this.selectRow(drawing.id);
      }
    }
  }

  selectRow(id: string) {
    this.mepGrid?.dxGrid?.instance?.selectRows([id], false);
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.showColumnLines = false;
    this.gridOptions.showColumnHeaders = false; // we draw our own header so the serach panel can be between header and grid
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.searchPanel = {
      visible: true,
      placeholder: this.translocoService.translate('drawingsFeature.batchDrawingVersioning.searchPlaceholder'),
    };
  }

  private onSelectionChanged(e) {
    if (e.selectedRowsData[0]) {
      this.drawingSelected.emit(e.selectedRowsData[0]);
    }
  }
}
