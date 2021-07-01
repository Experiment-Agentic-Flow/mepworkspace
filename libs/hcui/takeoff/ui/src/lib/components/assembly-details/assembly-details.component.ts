import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  Output,
  EventEmitter,
} from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyDetailsComponent implements OnInit, OnChanges {
  @Input() userId: string = undefined;
  @Input() assemblyItems: EstimateLineItem[];
  @Input() assemblyQuantity: number;
  @Input() isCustomizeAssemblyEnabled: boolean;

  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem[]>();
  gridOptions: MEPGridOptions;
  assemblyDetailsHeading = '';
  assemblyDetailsStorageKey: string = undefined;

  constructor(private columnDefinitions: AssemblyItemsGridDefinition, private translocoService: TranslocoService) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'itemId',
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('estimateTakeoff.addItem.noAssemblyItems');

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.total.dataField;
    }).calculateCellValue = (data) => {
      return data.quantity * (data.assemblyQuantity || 0);
    };

    this.gridOptions.onRowUpdated = this.onRowUpdated;
  }

  ngOnInit() {
    if (this.userId) {
      this.assemblyDetailsStorageKey = 'assembly-details-accordion-' + this.userId;
    }
    this.assemblyDetailsHeading = this.translocoService.translate('estimateTakeoff.addItem.assemblyDetails');

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.quantity.dataField;
    }).allowEditing = this.isCustomizeAssemblyEnabled;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) return;

    if (changes.assemblyItems) {
      this.gridOptions.dataSource = changes.assemblyItems.currentValue;
    } else if (changes.assemblyQuantity && this.gridOptions.dataSource) {
      this.gridOptions.dataSource = (<any[]>this.gridOptions.dataSource).map((row) => ({
        ...row,
        assemblyQuantity: changes.assemblyQuantity.currentValue,
      }));
    }
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.quantity,
      this.columnDefinitions.total,
    ];
  }

  onRowUpdated = (event) => {
    event.data.quantityManuallyChanged = true;
    this.assemblyItemChanged.emit(<any[]>this.gridOptions.dataSource);
  };
}
