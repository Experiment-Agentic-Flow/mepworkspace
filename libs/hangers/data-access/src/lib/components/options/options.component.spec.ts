/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hangersReducer, HangersState } from '../../+state/hangers.reducer';
import { getDistributionPreferences } from '../../+state/hangers.selectors';
import { OptionsComponent } from './options.component';
import * as initializeActions from './../../+state/hangers-initialize.actions';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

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
  distributionPreferences: { equalDistances: false, distanceFromFitting: 0, tableId: '1' },
  spinnerLabel: '',
  spinnerVisible: false,
  warningVisible: false
};

describe('OptionsComponent', () => {
  let component: OptionsComponent;
  let fixture: ComponentFixture<OptionsComponent>;
  let store: MockStore<HangersState>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [Store, provideMockStore({ initialState: mockedState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        }],
      declarations: [OptionsComponent],
      imports: [
        DevextremeTestDoublesModule,
        StoreModule.forRoot({
          reducer: hangersReducer
        }),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      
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
    TestBed.inject(MockStore).resetSelectors();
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

  it('should dispatch UpdateEqualDistance', () => {
    const spyDispatch = spyOn(store, 'dispatch').and.callThrough();

    const e = {
      value: true
    };
    component.updateEqualDistance(e);

    const actionArgs = spyDispatch.calls.first().args[0];

    expect(actionArgs.type).toEqual(initializeActions.UpdateEqualDistance.type);
    expect(actionArgs['useEqualDistance']).toEqual(true);
  });

  it('should dispatch updateDistanceFromFitting', () => {
    const spyDispatch = spyOn(store, 'dispatch').and.callThrough();

    const e = {
      value: 123
    };
    component.updateDistanceFromFitting(e);

    const actionArgs = spyDispatch.calls.first().args[0];

    expect(actionArgs.type).toEqual(initializeActions.UpdateDistanceFromFitting.type);
    expect(actionArgs['distance']).toEqual(123);
  });
});
