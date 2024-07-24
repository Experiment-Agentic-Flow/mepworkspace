import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable()
export class WorkBreakdownQuantityGridColumnDefinition {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[];
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private translocoService: TranslocoService
  ) {
  }

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('typicals.workBreakdown.grid.catalogueNumber'),
    alignment: 'left',
    allowSorting: false,
  });

  quantity = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('typicals.workBreakdown.grid.quantity'),
    dataField: 'quantity',
    name: 'quantity',
    width: 95,
    allowEditing: true,
    allowSorting: false,
    showInColumnChooser: false,
  });

  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }
}
