import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';

export interface ElectricalLoad {
  id: number;
  name: string;
  phase: string;
  voltage: number;
  current: number;
  power: number;
  loadType: string;
  panel: string;
  circuit: string;
  status: string;
}

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent],
  templateUrl: './bulkedit-load.component.html',
  styleUrl: './bulkedit-load.component.scss',
})
export class BulkEditLoadComponent {
  readonly loads: ElectricalLoad[] = [
    { id: 1, name: 'Load 1', phase: '3-Phase', voltage: 480, current: 32.5, power: 27.0,  loadType: 'Motor',      panel: 'MDP-A', circuit: 'A-1',  status: 'Active' },
    { id: 2, name: 'Load 2', phase: '1-Phase', voltage: 120, current: 15.0, power:  1.8,  loadType: 'Lighting',   panel: 'LP-01', circuit: 'B-3',  status: 'Active' },
    { id: 3, name: 'Load 3', phase: '3-Phase', voltage: 480, current: 48.2, power: 40.0,  loadType: 'Motor',      panel: 'MDP-A', circuit: 'A-3',  status: 'Active' },
    { id: 4, name: 'Load 4', phase: '1-Phase', voltage: 120, current: 20.0, power:  2.4,  loadType: 'Receptacle', panel: 'LP-01', circuit: 'C-1',  status: 'Active' },
    { id: 5, name: 'Load 5', phase: '1-Phase', voltage: 277, current:  8.6, power:  2.4,  loadType: 'Motor',      panel: 'LP-02', circuit: 'D-5',  status: 'Inactive' },
    { id: 6, name: 'Load 6', phase: '1-Phase', voltage: 120, current:  5.0, power:  0.6,  loadType: 'Lighting',   panel: 'EP-01', circuit: 'E-2',  status: 'Active' },
    { id: 7, name: 'Load 7', phase: '3-Phase', voltage: 208, current: 22.8, power:  8.2,  loadType: 'Motor',      panel: 'MDP-B', circuit: 'F-1',  status: 'Active' },
    { id: 8, name: 'Load 8', phase: '3-Phase', voltage: 208, current: 60.0, power: 21.6,  loadType: 'Equipment',  panel: 'MDP-B', circuit: 'F-3',  status: 'Active' },
    { id: 9, name: 'Load 9', phase: '3-Phase', voltage: 480, current: 50.0, power: 41.6,  loadType: 'Equipment',  panel: 'MDP-A', circuit: 'A-5',  status: 'Active' },
    { id: 10, name: 'Load 10', phase: '1-Phase', voltage: 240, current: 50.0, power: 12.0, loadType: 'Receptacle', panel: 'LP-03', circuit: 'G-2',  status: 'Inactive' },
  ];

  readonly gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    showBorders: true,
    showRowLines: true,
    rowAlternationEnabled: true,
    columnAutoWidth: true,
    height: '100%',
    width: '100%',
    editing: { mode: 'batch', allowUpdating: true, allowAdding: false, allowDeleting: false },
    selection: { mode: 'multiple', showCheckBoxesMode: 'always', allowSelectAll: true },
    filterRow: { visible: true },
    headerFilter: { visible: true },
    columnChooser: {
      enabled: true,
      mode: 'select',
      title: 'Choose Columns',
    },
    paging: { enabled: true, pageSize: 10 },
    pager: { visible: true, showPageSizeSelector: true, allowedPageSizes: [5, 10, 25], showInfo: true },
    columns: [
      { dataField: 'name', caption: 'Load Name', dataType: 'string', allowEditing: true  },
      { dataField: 'loadType', caption: 'Type', dataType: 'string', allowEditing: true,
        lookup: {
          dataSource: ['Motor', 'Lighting', 'Receptacle', 'Equipment'],
          valueExpr: 'this',
          displayExpr: 'this',
        }
      },
      { dataField: 'panel', caption: 'Panel', dataType: 'string', allowEditing: true  },
      { dataField: 'circuit', caption: 'Circuit', dataType: 'string', allowEditing: true  },
      { dataField: 'phase', caption: 'Phase', dataType: 'string', allowEditing: true,
        lookup: {
          dataSource: ['1-Phase', '3-Phase'],
          valueExpr: 'this',
          displayExpr: 'this',
        }
      },
      { dataField: 'voltage', caption: 'Voltage (V)', dataType: 'number', allowEditing: true  },
      { dataField: 'current', caption: 'Current (A)', dataType: 'number', allowEditing: true  },
      { dataField: 'power', caption: 'Power (kW)', dataType: 'number', allowEditing: false },
      { dataField: 'status', caption: 'Status', dataType: 'string', allowEditing: true,
        lookup: {
          dataSource: ['Active', 'Inactive'],
          valueExpr: 'this',
          displayExpr: 'this',
        }
      },
    ],
  };
}
