import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as primaryDrawingActions from './split-primary-drawing.actions';
import { SplitPrimaryDrawingFacade } from './split-primary-drawing.facade';
import { PrimaryDrawingPartialState, initialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';
import { provideMockActions } from '@ngrx/effects/testing';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('PrimaryDrawingFacade', () => {
  let facade: SplitPrimaryDrawingFacade;
  let store: MockStore<PrimaryDrawingPartialState>;
  let actions$;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<PrimaryDrawingPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    expect(facade).toBeTruthy();
  });

  it('should dispatch primaryDrawingDetached action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.splitPrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.splitPrimaryDrawing());
  });

  it('should dispatch primaryDrawingCombined action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.combinePrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.combinePrimaryDrawing());
  });

  it('should select isPrimaryDrawingDetached$', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === primaryDrawingQuery.getIsPrimaryDrawingDetached) {
        return of(true);
      }
      return EMPTY;
    });
    const facadeStub = TestBed.inject(SplitPrimaryDrawingFacade);

    const emits = [];
    facadeStub.isPrimaryDrawingDetached$.subscribe((isDetached) => {
      emits.push(isDetached);
    });

    expect(emits[0]).toEqual(true);
  });

  it('should dispatch setIsPrimaryDrawingDetached action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.setIsPrimaryDrawingDetached();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.setIsPrimaryDrawingDetached());
  });

  it('should listen for broadcastStartDrawingTakeoff action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const takeoffTool: CanvasCommand = {
      tool: {
        name: 'test',
      },
    } as CanvasCommand;
    const estimateLineItemId = '1';
    const expectedAction = SplitPrimaryDrawingBroadcastedActions.broadcastStartDrawingTakeoff({
      takeoffTool,
      estimateLineItemId
    })

    actions$ = hot('a', {
      a: expectedAction
    });

    const emits = [];
    facade.isDrawingTakeoffStarted$.subscribe((action) => {
      emits.push(action);
    });
    getTestScheduler().flush();

    expect(emits[0]).toEqual(expectedAction);
  });
});
