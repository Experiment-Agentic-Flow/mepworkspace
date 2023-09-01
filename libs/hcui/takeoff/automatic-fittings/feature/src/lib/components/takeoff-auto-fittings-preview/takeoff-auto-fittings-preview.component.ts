import { Component, OnInit } from '@angular/core';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';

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

    this.stateService.activeTakeoff$.pipe(
      filter((activeTakeoff) => activeTakeoff !== null && activeTakeoff.length > 0),
      withLatestFrom(this.stateService.selectedSize$),
      takeUntil(this.unsubscribe$))
      .subscribe(([activeTakeoff, selectedSize]) => { 
        let itemDetail = <any> {
          description: activeTakeoff.description,
          size: selectedSize,
          quantity: activeTakeoff.length
        }
        this.gridOptions.dataSource =  [itemDetail];
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
