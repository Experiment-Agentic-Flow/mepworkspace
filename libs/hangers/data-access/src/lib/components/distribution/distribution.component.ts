/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { HangersState } from '../../+state/hangers.reducer';
import { getDistributionPreferences, getTablePreferences, getTables } from '../../+state/hangers.selectors';
import { InitDistribution, UpdateTableId } from '../../+state/hangers-initialize.actions';
import { PollUploadModelStatus } from '../../+state/hangers-prepare.actions';
import { PollDistributionStatus } from '../../+state/hangers-status.actions';
import { select, Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'mep-hangers-distribution',
  templateUrl: './distribution.component.html',
  styleUrls: ['./distribution.component.scss'],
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

  constructor(protected store: Store<HangersState>) {}

  ngOnInit() {
    this.getTable();
    this.getAllTables();
    this.setPreferences();
    this.initializeDistribution();
  }

  initializeDistribution() {
    this.store.dispatch(InitDistribution());
    this.store.dispatch(PollDistributionStatus());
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
      }
    });
  }

  onPresetChange(event) {
    this.table = this.tables.find((tb) => tb.id === event.value);
    this.table = JSON.parse(JSON.stringify(this.table));
    this.store.dispatch(PollUploadModelStatus());
    this.store.dispatch(UpdateTableId({tableId: event.value}))
  }

  menuItems(event) {
    console.log(event);
    if (event.row === undefined) return;
    if (event.row.rowType === 'data') {
      event.items = [
        {
          text: 'Edit',
          onItemClick: function () {
            event.component.editRow(event.row.rowIndex);
          },
        },
      ];
      if (this.table.distributionDimensionsList.length < this.MaxTableSize - 1) {
        event.items.push({
          text: 'Insert',
          onItemClick: function () {
            event.component.addRow();
          },
        });
      }
      if (this.table.distributionDimensionsList.length > this.MinTableSize) {
        event.items.push({
          text: 'Delete',
          onItemClick: function () {
            event.component.deleteRow(event.row.rowIndex);
          },
        });
      }
    }
  }
}
