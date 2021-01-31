/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hangersReducer, HangersState } from '../../+state/hangers.reducer';
import { getDistributionPreferences } from '../../+state/hangers.selectors';
import { DistributionTableWsService } from '../../services/distribution-table-ws.service';
import { OptionsComponent } from './options.component';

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
    DistanceFromFitting: 0.0
  },
  table: {
    id: '1',
    presetName: 'dummy',
    distributionDimensionsList: [{ diameter: 1, maxHangersDistance: 2 }, { diameter: 10, maxHangersDistance: 23 }]
  },
  tables: [
    {
      id: '1',
      presetName: 'dummy',
      distributionDimensionsList: [{ diameter: 1, maxHangersDistance: 2 }, { diameter: 10, maxHangersDistance: 23 }]
    },
    {
      id: '2',
      presetName: 'dummytwo',
      distributionDimensionsList: [{ diameter: 5, maxHangersDistance: 78 }, { diameter: 1, maxHangersDistance: 25 }]
    }
  ],
  hangersOptionsLoaded: false,
  validSelection: false,
  distributionPreferences: { equalDistances: false, distanceFromFitting: 0, tableId: '1' }
};

describe('OptionsComponent', () => {
  let component: OptionsComponent;
  let fixture: ComponentFixture<OptionsComponent>;
  let store: MockStore<HangersState>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [DistributionTableWsService, Store, provideMockStore({ initialState: mockedState })],
      declarations: [OptionsComponent],
      imports: [
        StoreModule.forRoot({
          reducer: hangersReducer
        })
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    store = TestBed.inject<Store<HangersState>>(Store) as MockStore<HangersState>;
    store.setState({
      ...mockedState
    });
    store.refreshState();
    jasmine.clock().uninstall();
    jasmine.clock().install();
    fixture = TestBed.createComponent(OptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    store.overrideSelector(getDistributionPreferences, { equalDistances: false, distanceFromFitting: 0, tableId: '1' });
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set preferences', () => {
    component.setPreferences();
    setTimeout(() => {
      expect(component.equalDistance).toEqual(mockedState.hangersOptions.EqualDistances);
    }, 100);
    setTimeout(() => {
      expect(component.distanceFromFitting).toEqual(mockedState.hangersOptions.DistanceFromFitting + ' mm');
    }, 100);
  });
});
