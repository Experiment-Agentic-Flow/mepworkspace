import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { TakeoffFacade } from './takeoff.facade';
import { PersistConfigService } from '@hcworkspace/persist';
import { of, EMPTY } from 'rxjs';
import { TakeoffService } from '../services/takeoff.service';
import { LogsFacade } from '@hcworkspace/logger';
import { TakeoffDataModel, TakeoffView, TakeoffViewModel, TakeoffPartialState, TAKEOFF_FEATURE_KEY, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { takeoffQuery } from './takeoff.selectors';
import { DateutilsService } from '@hcworkspace/utils-common';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as TakeoffActions from './takeoff.actions';
import { LoadUniqueLuckinsTakeoffItems, AddNewLuckinsTakeoffItem } from './takeoff.actions';

describe('TakeoffFacade', () => {
  const initialState: TakeoffPartialState = {
    [TAKEOFF_FEATURE_KEY]: {
      list: null,
      loaded: false,
      footerLaborTotal: null,
      footerPriceTotal: null,
      canvasMetrics: [],
      auditTrail: [],
      newRun: null,
      takeoffSaving: false,
      takeoffDeleting: false,
      runActive: false,
      runValid: false,
      isTicksheetCollapsed: false,
      uniqueLuckinsTakeoffItems: []
    }
  };

  let store: MockStore<TakeoffPartialState>;

  const logsFacade: LogsFacade = <any>{
    get allLogs$() {
      return;
    },
    loadUserLogs() {},
    saveLog(op, msg) {}
  };
  const dateutilsService: DateutilsService = <any>{};

  const takeoffViewMock: TakeoffView = {
    auditList: null,
    takeoffRecords: [],
    canvasRecords: [],
    totalPrice: 2,
    totalLabor: 2,
    message: 'success'
  };
  const mockTakeoffService = jasmine.createSpyObj('TakeoffService', ['getAllTakeoffByDrawingId']);
  mockTakeoffService.getAllTakeoffByDrawingId.and.returnValue(of(new Array<TakeoffDataModel>()));

  const mockTakeoffService2 = jasmine.createSpyObj('TakeoffService', ['getAllTakeoffRecordsByDrawingId']);
  mockTakeoffService2.getAllTakeoffRecordsByDrawingId.and.returnValue(of(takeoffViewMock));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TakeoffService, useValue: mockTakeoffService2 },
        { provide: DateutilsService, useFactory: () => dateutilsService },
        provideMockStore({
          initialState
        }),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        TakeoffFacade,
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} }
      ]
    });

    store = TestBed.get(Store);
  });

  it('loadAll() should dispatch a LoadTakeoff action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.loadAll('123');

    const calledAction = dispatchSpy.calls.first().args[0];
    expect(calledAction).toEqual(jasmine.any(TakeoffActions.LoadTakeoff));
  });

  it('loadAll() should update allTakeoff$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === takeoffQuery.getAllTakeoff) {
        return of([]);
      }
      return EMPTY;
    });

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.loadAll('123');

    const emits = [];
    facade.allTakeoff$.subscribe((takeoff: TakeoffViewModel[]) => {
      emits.push(takeoff);
    });
    expect(emits[0]).toEqual([]);
  });

  it('should dispatch a CollapseTickSheetPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.collapseTicksheetPanel(true);

    const calledAction = dispatchSpy.calls.first().args[0];
    expect(calledAction).toEqual(jasmine.any(TakeoffActions.CollapseTicksheetPanel));
  });

  it('collapseTicksheetPanel() should update isTickSheetCollapsed$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === takeoffQuery.getIsTicksheetCollapsed) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.collapseTicksheetPanel(true);

    const emits = [];
    facade.isTicksheetCollapsed$.subscribe((status: boolean) => {
      emits.push(status);
    });
    expect(emits[0]).toEqual(true);
  });

  it('loadUniqueLuckinsTakeoffItems should dispatch a LoadUniqueLuckinsTakeoffItems action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.loadUniqueLuckinsTakeoffItems('123');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadUniqueLuckinsTakeoffItems));
  });

  it('addUniqueLuckinsTakeoffItem should dispatch a AddNewLuckinsTakeoffItem action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const newItem: UniqueTakeoffs = {
      fittingEntryId: '123',
      unitPrice: 2,
      unitLabor: 1
    };

    const facade = new TakeoffFacade(store, dateutilsService);
    facade.addUniqueLuckinsTakeoffItem(newItem);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(AddNewLuckinsTakeoffItem));
  });
});
