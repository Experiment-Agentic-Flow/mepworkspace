import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { filter } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { cloneDeep } from 'lodash';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-takeoff-auto-fittings-preview',
  templateUrl: './takeoff-auto-fittings-preview.component.html',
  styleUrls: ['./takeoff-auto-fittings-preview.component.scss'],
  providers: [TakeoffAutoFittingsGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffAutoFittingsPreviewComponent {
  gridOptions: MEPGridOptions;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(
    private columnDefinitions: TakeoffAutoFittingsGridColumnDefinition,
    private autoFittingsFacade: AutomaticFittingsFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private customItemsTakeofFacade: CustomItemsTakeoffFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService
  ) {
    this.setupGridOptions();

    combineLatest([
      this.coreTakeoffApi.activeTakeoff$,
      this.libraryTakeoffFacade.selectedSize$,
      this.customItemsTakeofFacade.contentSize$,
      this.autoFittingsFacade.fittingsSolutions$,
    ])
      .pipe(
        filter(([activeTakeoff]) => activeTakeoff != null),
        takeUntilDestroyed()
      )
      .subscribe(([activeTakeoff, selectedSize, contentSize, solutions]) => {
        if (activeTakeoff.length) {
          let itemDetail = <any>{
            itemDescription: activeTakeoff.description,
            sizeString: activeTakeoff.catalog == Catalog.Custom ? contentSize : selectedSize,
            quantity: activeTakeoff.length,
          };
          const solutionsToDisplay: Partial<EstimateLineItem>[] = cloneDeep(solutions);
          this.gridOptions.dataSource = [...solutionsToDisplay.reverse(), itemDetail];
        } else if ((!solutions || solutions.length === 0) && !this.sharedGraphicalTakeoffApi.multiPageRunInfo()) {
          this.gridOptions.dataSource = [];
        }
      });
  }

  private setupGridOptions() {
    this.gridOptions = createGridOptions({
      columns: [this.columnDefinitions.description, this.columnDefinitions.size, this.columnDefinitions.quantity],
      allowColumnResizing: true,
      allowColumnReordering: false,
      dataSource: [],
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });

    this.gridOptions.noDataText = this.translocoService.translate(
      'takeoffAutomaticFittings.automaticFittingsGrid.noItems'
    );
  }
}
