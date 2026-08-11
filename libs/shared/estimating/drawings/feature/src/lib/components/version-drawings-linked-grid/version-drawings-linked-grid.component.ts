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
import { LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { CellHoverChangedEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { VersionDrawingsLinkedGridColumnDefinition } from './configuration/version-drawings-linked-grid-column-definition';
import { VersionDrawingsLinkedGridExtensionMethods } from './configuration/version-drawings-linked-grid-extension-methods';
import { VersionDrawingsLinkedGridConfig } from './configuration/version-drawings-linked-grid.config';
import { LinkedDrawingsCellTemplateComponent } from './templates/linked-drawings-cell-template/linked-drawings-cell-template.component';

@Component({
  selector: 'mep-version-drawings-linked-grid',
  imports: [SharedUserInterfaceMepGridModule, TranslocoDirective],
  templateUrl: './version-drawings-linked-grid.component.html',
  styleUrls: ['./version-drawings-linked-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    VersionDrawingsLinkedGridColumnDefinition,
    VersionDrawingsLinkedGridConfig,
    LinkedDrawingsCellTemplateComponent,
  ],
})
export class VersionDrawingsLinkedGridComponent implements OnInit, OnChanges {
  @Input() linkedDrawings: LinkedDrawingItem[] = [];
  @Input() allowUnlinking = true;
  @Output() unlinkDrawingsClicked = new EventEmitter<LinkedDrawingItem>();

  gridOptions: MEPGridOptions;
  hoveredRow: LinkedDrawingItem;
  focusedRow: LinkedDrawingItem;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: VersionDrawingsLinkedGridConfig,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    let change = changes.linkedDrawings as SimpleChange;
    if (this.gridOptions && change && change.previousValue !== change.currentValue) {
      this.gridOptions.dataSource = this.linkedDrawings;
      if (
        this.focusedRow &&
        !this.linkedDrawings.find((ld) => ld.currentDrawing.id === this.focusedRow.currentDrawing.id)
      )
        this.focusedRow = undefined;
      if (
        this.hoveredRow &&
        !this.linkedDrawings.find((ld) => ld.currentDrawing.id === this.hoveredRow.currentDrawing.id)
      )
        this.hoveredRow = undefined;
    }

    change = changes.allowUnlinking as SimpleChange;
    if (change && change.previousValue !== change.currentValue) {
      const allowUnlinking = change.currentValue == true;
      if (this.focusedRow) this.focusedRow.showUnlinkButton = allowUnlinking;
      if (this.hoveredRow) this.hoveredRow.showUnlinkButton = allowUnlinking;
    }
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.linkedDrawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.keyExpr = 'currentDrawing.id';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.showColumnLines = false;
    this.gridOptions.noDataText = this.translocoService.translate(
      'drawingsFeature.batchDrawingVersioning.linkedDrawingsEmptyText'
    );
    this.gridOptions.showColumnHeaders = false; // we draw our own header so the search panel can be between header and grid
    this.gridOptions.toolbarOptions.visible = false;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.height = '100%';
    this.gridOptions.onCellHoverChanged = this.onCellHoverChanged.bind(this);
    this.gridOptions.onSelectionChanged = this.onSelectionChanged.bind(this);
    this.gridOptions.onRowPrepared = (e) => {
      if (e.rowType === 'data' && (e.data as LinkedDrawingItem)?.isAutoLinked) {
        e.rowElement.setAttribute('data-auto-linked', 'true');
      }
    };

    this.gridOptions.extensionMethods = createExtensionMethods(<VersionDrawingsLinkedGridExtensionMethods>{
      unlinkDrawingsClicked: (event: { data: LinkedDrawingItem }) => this.onUnlinkDrawingsClicked(event.data),
    });
  }

  // We handle all hovering and selecting and displaying of the "Unlink" button here
  onCellHoverChanged(e: CellHoverChangedEvent) {
    const mouseOut = e.eventType === 'mouseout';

    if (mouseOut) {
      if (this.hoveredRow && this.hoveredRow != this.focusedRow) this.hoveredRow.showUnlinkButton = false;

      this.hoveredRow = undefined;
    } else {
      const newHoveredRow = e.data as LinkedDrawingItem;

      this.hoveredRow = newHoveredRow;
      if (this.hoveredRow && this.allowUnlinking) this.hoveredRow.showUnlinkButton = true;
    }
  }

  onSelectionChanged(e: SelectionChangedEvent) {
    this.updateFocusRow(e.selectedRowsData[0] as LinkedDrawingItem);
  }

  updateFocusRow(focusedRow: LinkedDrawingItem) {
    if (focusedRow && focusedRow != this.focusedRow) {
      if (this.focusedRow && this.focusedRow != this.hoveredRow) this.focusedRow.showUnlinkButton = false;

      if (this.allowUnlinking) focusedRow.showUnlinkButton = true;

      this.focusedRow = focusedRow;
    }
  }

  onUnlinkDrawingsClicked(data: LinkedDrawingItem) {
    this.unlinkDrawingsClicked.emit(data);
  }
}
