/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { DistributionTableService } from '../../services/distribution-table.service';
import { HangersState } from '../../+state/hangers.reducer';
import { select, Store } from '@ngrx/store';
import { InitPreferences, InitTable, InitTables } from '../../+state/hangers-initialize.actions';
import { getDistributionPreferences, getTablePreferences, getTables } from '../../+state/hangers.selectors';

@Component({
  selector: 'mep-hangers-distribution',
  templateUrl: './distribution.component.html',
  styleUrls: ['./distribution.component.scss']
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
  last: Table;

  constructor(protected store: Store<HangersState>, private distributionTableWSService: DistributionTableService) {}

  ngOnInit() {
    this.store.dispatch(InitPreferences());
    this.setPreferences();
    this.store.dispatch(InitTables());
    this.getAllTables();
  }

  setPreferences() {
    this.store.select(getDistributionPreferences).subscribe((value: DistributionPreferences) => {
      this.preferences = value;
      this.store.dispatch(InitTable({ tableId: this.preferences.tableId }));
      this.getTable();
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

  createTable(model: any): void {
    this.distributionTableWSService.createTable(model).subscribe();
  }

  updateTable(tableId: string, table: Table): void {
    this.distributionTableWSService.updateTable(tableId, table).subscribe((response) => {
      this.updatedTable = response;
    });
  }

  updateDistributionPreferences(userId: string, updatedPreference: DistributionPreferences): void {
    this.distributionTableWSService.updateDistributionPreferences(userId, updatedPreference).subscribe((response) => {
      this.updatedPreference = response;
    });
  }

  deleteTable(tableId: string) {
    this.distributionTableWSService.deleteTable(tableId).subscribe();
  }

  onPresetChange(event) {
    this.table = this.tables.find((tb) => tb.id == event.value);
  }

  menuItems(event) {
    console.log(event);
    if (event.row == undefined) return;
    if (event.row.rowType === 'data') {
      event.items = [
        {
          text: 'Edit',
          onItemClick: function () {
            event.component.editRow(event.row.rowIndex);
          }
        }
      ];
      if (this.table.distributionDimensionsList.length < this.MaxTableSize - 1) {
        event.items.push({
          text: 'Insert',
          onItemClick: function () {
            event.component.addRow();
          }
        });
      }
      if (this.table.distributionDimensionsList.length > this.MinTableSize) {
        event.items.push({
          text: 'Delete',
          onItemClick: function () {
            event.component.deleteRow(event.row.rowIndex);
          }
        });
      }
    }
  }
}
