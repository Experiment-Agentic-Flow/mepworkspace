import { Component, OnInit } from '@angular/core';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Subject, combineLatest } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-takeoff-auto-fittings-preview',
  templateUrl: './takeoff-auto-fittings-preview.component.html',
  styleUrls: ['./takeoff-auto-fittings-preview.component.scss'],
  providers: [TakeoffAutoFittingsGridColumnDefinition],
})
export class TakeoffAutoFittingsPreviewComponent implements OnInit {
  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject();

  constructor(private columnDefinitions: TakeoffAutoFittingsGridColumnDefinition, private stateService: StateService ) {}

  ngOnInit(): void {
    this.gridOptions = createGridOptions({
      columns: [this.columnDefinitions.description, this.columnDefinitions.size, this.columnDefinitions.quantity],
      allowColumnResizing: true,
      allowColumnReordering: false,
      dataSource: new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [],
        }),
      }),
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });

    combineLatest([this.stateService.activeTakeoff$, this.stateService.selectedSize$, this.stateService.contentSize$])
      .pipe(
        filter((activeTakeoff) => activeTakeoff !== null),
        takeUntil(this.unsubscribe$))
      .subscribe(([activeTakeoff, selectedSize, contentSize]) => {
        if (activeTakeoff.length) {
          let itemDetail = <any>{
            itemDescription: activeTakeoff.description,
            sizeString: activeTakeoff.catalog == Catalog.Custom ? contentSize : selectedSize,
            quantity: activeTakeoff.length
          }
          this.gridOptions.dataSource = [itemDetail];
        }
        else {
          this.gridOptions.dataSource = [];
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
