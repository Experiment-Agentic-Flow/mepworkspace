import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { VersionDrawingsConfig } from './configuration/version-drawings.config';

@Component({
  selector: 'mep-version-drawings',
  imports: [SharedUserInterfaceMepGridModule, TranslocoDirective],
  templateUrl: './version-drawings.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./version-drawings.component.scss'],
})
export class VersionDrawingsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() drawings: Drawing[];
  @Input() initiallySelectedDrawings: Drawing[] = [];
  @Output() close = new EventEmitter();
  @Output() continueToLink = new EventEmitter<Drawing[]>();

  versionDrawings: Drawing[] = [];
  drawingsSelectedQuantity: number;
  drawingsSelected: Drawing[];
  gridOptions: MEPGridOptions;
  selectAll = false;

  constructor(
    private versionDrawingsGridConfig: VersionDrawingsConfig,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.drawingsSelectedQuantity = 0;
    this.versionDrawings = this.drawings ?? [];
    this.configureGridOptions();
  }

  private configureGridOptions() {
    this.gridOptions = this.versionDrawingsGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.versionDrawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';

    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selectedRowKeys = this.initiallySelectedDrawings.map((d) => d.id);
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`drawingsFeature.batchDrawingVersioning.searchPlaceholder`),
    };
  }

  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowsData.some((x) => x.isConverting)) {
      return;
    }

    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }

    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };

    this.drawingsSelected = this.versionDrawings.filter((d) => (selectedRowKeys as string[]).includes(d.id));
    this.drawingsSelectedQuantity = this.drawingsSelected.length;
  }

  cancelClicked() {
    this.close.emit();
  }

  continueClicked() {
    this.continueToLink.emit(this.drawingsSelected);
  }
}
