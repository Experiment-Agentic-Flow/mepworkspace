/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { DistributionTableWsService } from '../../services/distribution-table-ws.service';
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
  preferences: DistributionPreferences;
  table: Table;
  tables: Table[];
  updatedTable: any;
  updatedPreference: any;
  selectedTableId: string;

  constructor(protected store: Store<HangersState>, private distributionTableWSService: DistributionTableWsService) {}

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
    this.store.pipe(select(getTablePreferences)).subscribe(value => {
      this.table = value;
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
    this.distributionTableWSService.createTable(model).subscribe(error => {
      console.log(error);
    });
  }

  updateTable(tableId: string, table: Table): void {
    this.distributionTableWSService.updateTable(tableId, table).subscribe(
      response => {
        this.updatedTable = response;
      },
      error => {
        console.log(error);
      }
    );
  }

  updateDistributionPreferences(userId: string, updatedPreference: DistributionPreferences): void {
    this.distributionTableWSService.updateDistributionPreferences(userId, updatedPreference).subscribe(
      response => {
        this.updatedPreference = response;
      },
      error => {
        console.log(error);
      }
    );
  }

  deleteTable(tableId: string) {
    this.distributionTableWSService.deleteTable(tableId).subscribe(error => {
      console.log(error);
    });
  }

  onPresetChange(event) {
    // this.store.dispatch(InitTable({tableId : this.selectedTableId}));
    // this.getTable();
    //event.value is the id that is selected
    this.table = this.tables.find(tb => tb.id == event.value);
    // this.table.distributionDimensionsList = this.table.distributionDimensionsList.sort((a,b) => (a.diameter > b.diameter ? 1: -1));
  }
}
