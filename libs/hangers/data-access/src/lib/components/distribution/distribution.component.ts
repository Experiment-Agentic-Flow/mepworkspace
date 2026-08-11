/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { HangersState } from '../../+state/hangers.reducer';
import { getDistributionPreferences, getTablePreferences, getTables } from '../../+state/hangers.selectors';
import { UpdateTableId } from '../../+state/hangers-initialize.actions';
import { select, Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-hangers-distribution',
  templateUrl: './distribution.component.html',
  styleUrls: ['./distribution.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributionComponent implements OnInit {
  readonly MaxTableSize: number = 1000;
  readonly MinTableSize: number = 1;
  preferences: DistributionPreferences;
  table: Table;
  tables: Table[];
  updatedTable: any;
  updatedPreference: any;
  selectedTableId: string;
  connected$ = new BehaviorSubject<boolean>(false);
  connState: boolean;

  constructor(
    protected store: Store<HangersState>,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.getTable();
    this.getAllTables();
    this.setPreferences();
  }

  connected(data: boolean) {
    this.connState = data;
    this.connected$.next(this.connState);
  }

  setPreferences() {
    this.store.select(getDistributionPreferences).subscribe((value: DistributionPreferences) => {
      this.preferences = value;
    });
  }

  getTable() {
    this.store.pipe(select(getTablePreferences)).subscribe((value) => {
      this.table = JSON.parse(JSON.stringify(value));
    });
  }

  getAllTables() {
    this.store.pipe(select(getTables)).subscribe((value: Table[]) => {
      this.tables = value;
      if (this.tables != null) {
        this.tables = value.slice().sort((a, b) => (a.presetName > b.presetName ? 1 : -1));
      } else {
        this.tables = [];
      }
    });
  }

  onPresetChange(event) {
    this.table = this.tables.find((tb) => tb.id === event.value);
    this.table = JSON.parse(JSON.stringify(this.table));
    this.store.dispatch(UpdateTableId({ tableId: event.value }));
  }

  menuItems(event) {
    console.log(event);
    if (event.row === undefined) return;
    if (event.row.rowType === 'data') {
      event.items = [
        {
          text: this.translocoService.translate('distribution.edit'),
          onItemClick: function () {
            event.component.editRow(event.row.rowIndex);
          },
        },
      ];
      if (this.table.distributionDimensionsList.length < this.MaxTableSize - 1) {
        event.items.push({
          text: this.translocoService.translate('distribution.insert'),
          onItemClick: function () {
            event.component.addRow();
          },
        });
      }
      if (this.table.distributionDimensionsList.length > this.MinTableSize) {
        event.items.push({
          text: this.translocoService.translate('distribution.delete'),
          onItemClick: function () {
            event.component.deleteRow(event.row.rowIndex);
          },
        });
      }
    }
  }
}
