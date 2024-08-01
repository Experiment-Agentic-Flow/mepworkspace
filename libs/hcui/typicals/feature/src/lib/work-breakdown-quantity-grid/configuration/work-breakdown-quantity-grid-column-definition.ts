import { Injectable } from '@angular/core';
import {
  createAsyncRule,
  createColumnOptions,
  createCustomRule,
  createRequiredRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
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
  constructor(private translocoService: TranslocoService) {}

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('typicals.workBreakdown.grid.name'),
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
    editorOptions: { format: '#0', step: 1, showClearButton: false },

    validationRules: [
      createCustomRule({
        message: this.translocoService.translate('typicals.workBreakdown.grid.tagsQuantity'),
        validationCallback: this.validateTagsQuantity.bind(this),
        reevaluate: true,
      }),
    ],
  });

  validateTagsQuantity(event): boolean {
    const userInput = event.value;

    if (Math.sign(userInput) === 1 || userInput === 0) return true;

    return false;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }
}
