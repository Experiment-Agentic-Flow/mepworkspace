/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersState } from '../../+state/hangers.reducer';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { Table } from '../../models/table.model';
import { DistributionComponent } from './distribution.component';
import { getDistributionPreferences, getTablePreferences, getTables } from '../../+state/hangers.selectors';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpResponse } from '@angular/common/http';
import * as initializeActions from './../../+state/hangers-initialize.actions';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxSelectBoxModule, DxDataGridModule, DxTreeListModule, DxFormModule, DxCheckBoxModule, DxTemplateModule, DxTextBoxModule, DxDropDownButtonModule, DxButtonModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';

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
  spinnerLabel: '',
  spinnerVisible: false,
  warningVisible: false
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

fdescribe('DistributionComponent', () => {
  let component: DistributionComponent;
  let fixture: ComponentFixture<DistributionComponent>;
  let store: MockStore<HangersState>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [DistributionComponent],
      providers: [Store, provideMockStore({ initialState: mockedState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        }],
      imports: [
        MockModule(DxSelectBoxModule),
        MockModule(DxDataGridModule),
        MockModule(DxTemplateModule),
        MockModule(DxTextBoxModule),
        MockModule(DxDropDownButtonModule),
        MockModule(DxButtonModule),
        MockModule(DxFormModule),
         FormsModule, ReactiveFormsModule, HttpClientTestingModule, StoreModule.forRoot({}),TranslocoTestingModule
        ],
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
    TestBed.inject(MockStore).resetSelectors();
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

  it('get all tables failed', () => {
    store.overrideSelector(getTables, null);

    component.getAllTables();
    expect(component.tables.length).toEqual(0);
  });

  it('get all tables failed', () => {
    store.overrideSelector(getTables, [
      {
        id: '1',
        presetName: '2-dummy',
        distributionDimensionsList: [
          { diameter: 1, maxHangersDistance: 2 },
          { diameter: 10, maxHangersDistance: 23 }
        ]
      },
      {
        id: '2',
        presetName: '1-dummy',
        distributionDimensionsList: [
          { diameter: 5, maxHangersDistance: 78 },
          { diameter: 1, maxHangersDistance: 25 }
        ]
      }
    ]);

    component.getAllTables();
    expect(component.tables.length).toEqual(2);
  });

   it('get preference by userId', () => {
    component.setPreferences();
    expect(component.preferences).toEqual(mockedState.distributionPreferences);
  });

  it('should change preset', () => {
    const e = {
      value: '1'
    };
    component.onPresetChange(e);
    expect(component.table).toEqual(mockedState.table);
  });

  it('should dispatch UpdateTableId', () => {
    const spyDispatch = spyOn(store, 'dispatch').and.callThrough();

    const e = {
      value: '2'
    };
    component.onPresetChange(e);

    const actionArgs = spyDispatch.calls.first().args[0];

    expect(actionArgs.type).toEqual(initializeActions.UpdateTableId.type);
    expect(actionArgs['tableId']).toEqual('2');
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
    expect(event.items[0].text).toBe('en.distribution.edit');
    expect(event.items[1].text).toBe('en.distribution.delete');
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
    expect(event.items[0].text).toBe('en.distribution.edit');
    expect(event.items[1].text).toBe('en.distribution.insert');
  });
});
function MockModules(DxSelectBoxModule: any, DxFormModule: any, DxCheckBoxModule: any, DxTemplateModule: any, DxTextBoxModule: any, DxDropDownButtonModule: any, DxButtonModule: any): any {
  throw new Error('Function not implemented.');
}

