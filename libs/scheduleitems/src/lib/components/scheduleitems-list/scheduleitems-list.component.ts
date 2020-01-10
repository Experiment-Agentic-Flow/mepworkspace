import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { of } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType } from '../../models/scheduleitem.model';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';
import { takeWhile, switchMap, mapTo } from 'rxjs/operators';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { map } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';

export class LocalizedQuantityType {
  id: string;
  description: string;
}

@Component({
  selector: 'mep-scheduleitems-list',
  templateUrl: './scheduleitems-list.component.html',
  styleUrls: ['./scheduleitems-list.component.scss'],
  providers: [GridRowManagerService]
})
export class ScheduleItemsListComponent implements OnInit, OnDestroy, AfterViewInit {
  private alive = true;

  translator: any;
  showBusy$;
  dataSource: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  itemTypesDataSource: DataSource;
  itemTypes = [{name: 'Equipment',id: "test"}];

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(private scheduleitemsFacade: ScheduleitemsFacade, translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.showBusy$ = of(true).pipe(
      switchMap(() => this.scheduleitemsFacade.allScheduleitems$),
      mapTo(false)
    );

    this.scheduleitemsFacade.allScheduleitems$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe(items => {
        this.dataSource = [...items];
      });

    this.itemTypesDataSource = new DataSource(this.itemTypes);

    this.quantityTypes = this.getQuantityTypes();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.alive = false;
  }

  ngAfterViewInit() {
    const config = new NewRowConfig<ScheduleItem>();
    config.newRowPosition = 'bottom';
    config.autoAddNewRow = true;
    config.newRowData = {
      symbol: null,
      description: null,
      labor: 0.000,
      price: 0.00,
      itemType: '',
      quantityType: QuantityType.countBased
    }

    this.gridService.initialize(this.dataGrid, config, this.dataSource);
  }

  addNewItemType(data) {
    if (data.text) {
      const newGuid = Guid.create().toString();
      const newItem = {
        name: data.text,
        id: newGuid
      };
      this.itemTypesDataSource.store().insert(newItem);
      this.itemTypesDataSource.load();
      data.customItem = newItem;
    }
  }

  deleteRow = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }

  onKeyPress = (e) => {
    if (e.event.key === 46) {  // Delete key
      e.event.preventDefault();
    }
  }

  private getQuantityTypes(): LocalizedQuantityType[] {
    return [
      {
        id: QuantityType.countBased,
        description: this.translator[QuantityType.countBased]
      },
      {
        id: QuantityType.lengthBased,
        description: this.translator[QuantityType.lengthBased]
      },
    ]
  }
}