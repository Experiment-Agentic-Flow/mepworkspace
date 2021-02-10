/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hangersReducer, HangersState } from '../../+state/hangers.reducer';
import { getValidSelection } from '../../+state/hangers.selectors';
import { FooterComponent } from './footer.component';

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

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let store: MockStore<HangersState>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ StoreModule.forRoot({
      })],
      declarations: [FooterComponent],
      providers: [Store, provideMockStore({ initialState: mockedState })]
    }).compileComponents();
  }));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
      ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    });
    store = TestBed.inject<Store<HangersState>>(Store) as MockStore<HangersState>;
    store.setState({
      ...mockedState
    });
    store.refreshState();
    jasmine.clock().uninstall();
    jasmine.clock().install();
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    store.overrideSelector(getValidSelection, true);
    fixture.detectChanges();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe("log reporting", () => {    
    beforeEach(function(){
      spyOn(window.console, 'log');
    });
    it('should print place log message to console', () =>{
      component.placeMethod();
      expect(window.console.log).toHaveBeenCalled();
    })
    it('should print cancel log message to console', () =>{
      component.cancelMethod();
      expect(window.console.log).toHaveBeenCalled();
    })
  });

});
