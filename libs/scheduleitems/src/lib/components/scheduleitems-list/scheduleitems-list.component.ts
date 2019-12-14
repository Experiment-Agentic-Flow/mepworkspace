import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType } from '../../models/scheduleitem.model';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';
import { map, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { GridRowManagerService } from '@hcworkspace/utils-common';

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
  translator: any;
  localizationLanguage = "en-US";

  alive = true;
  showBusy$ = new BehaviorSubject(false);
  public dataSource: ScheduleItem[];
  itemTypes: string[] = ['Equipment'];
  quantityTypes: LocalizedQuantityType[] = [];

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(private scheduleitemsFacade: ScheduleitemsFacade, private translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');
    this.showBusy$ = new BehaviorSubject(true);
    this.scheduleitemsFacade.allScheduleitems$.pipe(takeWhile(() => this.alive))
      .subscribe(items => {
        setTimeout(() => {
          this.showBusy$.next(false);
        });
        this.dataSource = [...items];
      });

    this.quantityTypes = this.getQuantityTypes();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.alive = false;
  }

  ngAfterViewInit() {
    this.gridService.initialize(this.dataGrid, {
      newRowPosition: "bottom",
      autoAddNewRow: true,
      newRowTemplate: {
        id: null,
        symbol: null,
        description: null,
        labor: 0.000,
        price: 0.00,
        itemType: '',
        quantityType: QuantityType.countBased
      }
    },
      this.dataSource);

    if (this.dataGrid) {
      this.gridService.addRow();
    }
  }

  getQuantityTypes(): LocalizedQuantityType[] {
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

  addNewRow = (e) => {
    const newItem = {
      id: Guid.create().toString(),
      symbol: null,
      labor: 0.000,
      price: 0.00,
      quantityType: QuantityType.countBased
    }
    this.gridService.addRow();
  }

  deleteRow(data, event) {
    console.log("Delete not yet implemented");
  }

  validateSymbol = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }

  validateDescription = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }

  onKeyPress = (e) => {
    if (e.event.key === 46) {  // Delete key
      e.event.preventDefault();
    }
  }
}