import { Component, OnDestroy, OnInit } from '@angular/core';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject, combineLatest } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-takeoff-auto-fittings-preview',
  templateUrl: './takeoff-auto-fittings-preview.component.html',
  styleUrls: ['./takeoff-auto-fittings-preview.component.scss'],
  providers: [TakeoffAutoFittingsGridColumnDefinition],
  standalone: false
})
export class TakeoffAutoFittingsPreviewComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject<void>();

  constructor(
    private columnDefinitions: TakeoffAutoFittingsGridColumnDefinition,
    private autoFittingsFacade: AutomaticFittingsFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private customItemsTakeofFacade: CustomItemsTakeoffFacade,
    private translocoService: TranslocoService
  ) {}
  ngOnInit(): void {
    this.setupGridOptions();

    combineLatest([
      this.coreTakeoffFacade.activeTakeoff$,
      this.libraryTakeoffFacade.selectedSize$,
      this.customItemsTakeofFacade.contentSize$,
      this.autoFittingsFacade.fittingsSolutions$,
    ])
      .pipe(
        filter(([activeTakeoff]) => activeTakeoff != null),
        takeUntil(this.unsubscribe$)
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
        } else {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
