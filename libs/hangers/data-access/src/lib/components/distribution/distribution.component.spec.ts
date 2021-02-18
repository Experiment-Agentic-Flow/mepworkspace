/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersState } from '../../+state/hangers.reducer';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { DistributionTableService } from '../../services/distribution-table.service';
import { DistributionComponent } from './distribution.component';
import { getDistributionPreferences, getTablePreferences, getTables } from '../../+state/hangers.selectors';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpResponse } from '@angular/common/http';

export const mockTable: Table = {
  id: '',
  presetName: '',
  distributionDimensionsList: null,
};

export const updatedTable: Table = {
  id: '20',
  presetName: 'updated',
  distributionDimensionsList: null,
};

export const mockPreference: DistributionPreferences = {
  equalDistances: false,
  distanceFromFitting: 22,
  tableId: '5fbbcbe60a11b2990615454c',
};

export const updatedPreference: DistributionPreferences = {
  equalDistances: true,
  distanceFromFitting: 100,
  tableId: '5fbbcbe60a11b2990615454c',
};

const mockedState = {
  accessToken: '',
  sessionId: '',
  distributionKey: '',
  progressStatus: '',
  prepareStatus: '',
  issues: [],
  platformURL: '',
  hangersOptions: {
    TableName: '',
    EqualDistances: false,
    DistanceFromFitting: 0.0,
  },
  table: {
    id: '1',
    presetName: 'dummy',
    distributionDimensionsList: [
      { diameter: 1, maxHangersDistance: 2 },
      { diameter: 10, maxHangersDistance: 23 }
    ]
  },
  tables: [
    {
      id: '1',
      presetName: 'dummy',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 2 },
        { diameter: 10, maxHangersDistance: 23 }
      ]
    },
    {
      id: '2',
      presetName: 'dummytwo',
      distributionDimensionsList: [
        { diameter: 5, maxHangersDistance: 78 },
        { diameter: 1, maxHangersDistance: 25 }
      ]
    }
  ],
  hangersOptionsLoaded: false,
  validSelection: false,
  distributionPreferences: { equalDistances: false, distanceFromFitting: 0, tableId: '1' },
};

export const correctResponse = new HttpResponse({
  status: 200,
  statusText: 'Ok',
});

export const incorrectResponse = new HttpResponse({
  status: 204,
  statusText: 'Not Found',
});

export const errorResponse = new HttpResponse({
  status: 0,
  statusText: 'Unknown Error',
});

describe('DistributionComponent', () => {
  let component: DistributionComponent;
  let fixture: ComponentFixture<DistributionComponent>;
  let store: MockStore<HangersState>;
  let distributionService: DistributionTableService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DistributionComponent],
      providers: [DistributionTableService, Store, provideMockStore({ initialState: mockedState })],
      imports: [FormsModule, ReactiveFormsModule, HttpClientTestingModule, StoreModule.forRoot({})],
    }).compileComponents();
  }));

  beforeEach(() => {
    store = TestBed.inject<Store<HangersState>>(Store) as MockStore<HangersState>;
    store.setState({
      ...mockedState,
    });
    store.refreshState();
    jasmine.clock().uninstall();
    jasmine.clock().install();

    fixture = TestBed.createComponent(DistributionComponent);
    distributionService = TestBed.inject(DistributionTableService);
    component = fixture.componentInstance;

    store.overrideSelector(getDistributionPreferences, { equalDistances: false, distanceFromFitting: 0, tableId: '1' });
    store.overrideSelector(getTablePreferences, {
      id: '1',
      presetName: 'dummy',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 2 },
        { diameter: 10, maxHangersDistance: 23 }
      ]
    });
    store.overrideSelector(getTables, [
      {
        id: '1',
        presetName: 'dummy',
        distributionDimensionsList: [
          { diameter: 1, maxHangersDistance: 2 },
          { diameter: 10, maxHangersDistance: 23 }
        ]
      },
      {
        id: '2',
        presetName: 'dummytwo',
        distributionDimensionsList: [
          { diameter: 5, maxHangersDistance: 78 },
          { diameter: 1, maxHangersDistance: 25 }
        ]
      }
    ]);
    fixture.detectChanges();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should create distribution component', () => {
    expect(component).toBeTruthy();
  });

  it('should update connectionState', () => {
    component.connected(false);
    expect(component.connState).toEqual(false);
  });

  // Disable until we have a running microservice

  // it('should update connectionState to true when response is 200', () => {
  //   spyOn(distributionService, 'checkIfApiIsAvailable').and.returnValue(Observable.of(correctResponse));
  //   fixture = TestBed.createComponent(DistributionComponent);
  //   component = fixture.componentInstance;
  //   fixture.detectChanges();
  //   expect(component.connState).toEqual(true);
  // });

  // it('should update connectionState to false when response is not 200', () => {
  //   spyOn(distributionService, 'checkIfApiIsAvailable').and.returnValue(Observable.of(incorrectResponse));
  //   fixture = TestBed.createComponent(DistributionComponent);
  //   component = fixture.componentInstance;
  //   fixture.detectChanges();
  //   expect(component.connState).toEqual(false);
  // });

  // it('should update connectionState to false when response is invalid', () => {
  //   spyOn(distributionService, 'checkIfApiIsAvailable').and.returnValue(Observable.of(errorResponse));
  //   fixture = TestBed.createComponent(DistributionComponent);
  //   component = fixture.componentInstance;
  //   fixture.detectChanges();
  //   expect(component.connState).toEqual(false);
  // });

  it('should create table', () => {
    component.createTable(component.table);
    setTimeout(() => {
      expect(component.table).toEqual(mockTable);
    }, 100);
  });

  it('get table by id', () => {
    component.getTable();
    setTimeout(() => {
      expect(component.table).toEqual(mockedState.table);
    }, 100);
  });

  it('get all tables success', () => {
    component.getAllTables();
    expect(component.tables.length).toEqual(2);
  });

  it('get preference by userId', () => {
    component.setPreferences();
    expect(component.preferences).toEqual(mockedState.distributionPreferences);
  });

  it('update table', () => {
    component.updateTable('5fca0b620737f008b936afb9', updatedTable);
    setTimeout(() => {
      expect(component.updatedTable).toEqual(mockTable);
    }, 100);
  });

  it('update preference', () => {
    component.updateDistributionPreferences('5fca0b620737f008b936afb9', updatedPreference);
    setTimeout(() => {
      expect(component.updatedPreference).toEqual(mockPreference);
    }, 100);
  });

  it('delete', () => {
    component.deleteTable('5fca0b620737f008b936afb9');
    component.getAllTables();
    setTimeout(() => {
      expect(component.tables.length).toEqual(4);
    }, 100);
  });

  it('should change preset', () => {
    const e = {
      value: '1'
    };
    component.onPresetChange(e);
    expect(component.table).toEqual(mockedState.table);
  });

  it('should not create menu', () => {
    const e = {
      row: undefined
    };

    const result = component.menuItems(e);

    expect(result).toBe(undefined);
  });

  it('should create menu', () => {
    const event = {
      row: {
        rowType: 'data',
        rowIndex: 1
      },
      items: [],

      component: {
        addRow: function () { },
        deleteRow: function () { },
        editRow: function () { }
      }
    };

    component.getTable();
    component.menuItems(event);
    expect(event.items.length).toBe(3);
    event.items[0].onItemClick();
    event.items[1].onItemClick();
    event.items[2].onItemClick();
  });

  it('should fail creating menu', () => {
    const event = {
      row: {
        rowType: 'notdata',
        rowIndex: 1
      },
      items: []
    };

    component.getTable();
    component.menuItems(event);
    expect(event.items.length).toBe(0);
  });

  it('should create edit/delete menu', () => {
    const event = {
      row: {
        rowType: 'data',
        rowIndex: 1
      },
      items: []
    };

    component.getTable();
    component.table.distributionDimensionsList.length = component.MaxTableSize;
    component.menuItems(event);
    expect(event.items.length).toBe(2);
    expect(event.items[0].text).toBe('Edit');
    expect(event.items[1].text).toBe('Delete');
  });

  it('should create edit/insert menu', () => {
    const event = {
      row: {
        rowType: 'data',
        rowIndex: 1
      },
      items: []
    };

    component.getTable();
    component.table.distributionDimensionsList.length = component.MinTableSize;
    component.menuItems(event);
    expect(event.items.length).toBe(2);
    expect(event.items[0].text).toBe('Edit');
    expect(event.items[1].text).toBe('Insert');
  });
});
