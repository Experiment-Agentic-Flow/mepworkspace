import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import * as CoreTakeoffAction from '../+state/core-takeoff.actions';
import * as TakeoffQuery from '../+state/core-takeoff.selectors';
import * as TakeoffMeasureAction from '../+state/takeoff-measure/takeoff-measure.actions';
import * as TakeoffMeasureQuery from '../+state/takeoff-measure/takeoff-measure.selectors';
import * as TakeoffPanelAction from '../+state/takeoff-panel/takeoff-panel.actions';
import * as TakeoffPanelQuery from '../+state/takeoff-panel/takeoff-panel.selectors';
import * as TakeoffContextQuery from '../+state/takeoff-context/takeoff-context.selectors';
import { CoreTakeoffApiService } from './core-takeoff-api.service';

describe('CoreTakeoffApiService', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [CoreTakeoffApiService, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    const service = TestBed.inject(CoreTakeoffApiService);
    expect(service).toBeTruthy();
  });

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff from the store', () => {
      // Arrange
      const activeTakeoff = <any>{ count: 5, length: 2, measureType: ItemMeasureType.Length };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffQuery.getTakeoff, activeTakeoff);
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: ActiveTakeoff[] = [];
      service.activeTakeoff$.subscribe((v) => emits.push(v));

      // Assert
      expect(emits[0]).toEqual(activeTakeoff);
    });
  });

  describe('activeTakeoff signal', () => {
    it('should return the active takeoff from the store as a signal', () => {
      // Arrange
      const activeTakeoff = <any>{ count: 3 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffQuery.getTakeoff, activeTakeoff);
      const service = TestBed.inject(CoreTakeoffApiService);

      // Assert
      expect(service.activeTakeoff()).toEqual(activeTakeoff);
    });
  });

  describe('isMeasureLinked$', () => {
    it('should emit the measure linked state from the store', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffMeasureQuery.getIsTakeoffMeasureLinked, true);
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: boolean[] = [];
      service.isMeasureLinked$.subscribe((v) => emits.push(v));

      // Assert
      expect(emits[0]).toBe(true);
    });
  });

  describe('takeoffContext$', () => {
    it('should emit the takeoff context from the store', () => {
      // Arrange
      const context = <any>{ isTwoStageCommit: false };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffContextQuery.getTakeoffContext, context);
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: TakeoffContext[] = [];
      service.takeoffContext$.subscribe((v) => emits.push(v));

      // Assert
      expect(emits[0]).toEqual(context);
    });
  });

  describe('contentLoadFailed$', () => {
    [true, false].forEach((testCase) => {
      it(`should emit ${testCase} from the store`, (done) => {
        // Arrange
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(TakeoffPanelQuery.getContentLoadFailed, testCase);
        const service = TestBed.inject(CoreTakeoffApiService);

        // Assert
        service.contentLoadFailed$.subscribe((v) => {
          expect(v).toBe(testCase);
          done();
        });
      });
    });
  });

  describe('linkedMeasureCommitRequested$', () => {
    it('should emit when requestLinkedMeasureCommit is dispatched', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.linkedMeasureCommitRequested$.subscribe(spy);

      // Act
      actions$.next(TakeoffPanelAction.requestLinkedMeasureCommit());

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('measureTypeChanged$', () => {
    it('should emit when the measureType is changed via action', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: { measureType: ItemMeasureType }[] = [];
      service.measureTypeChanged$.subscribe((v) => emits.push(v));

      // Act
      actions$.next(CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count }));

      // Assert
      expect(emits[0]).toEqual({ measureType: 'count', type: CoreTakeoffAction.measureTypeChanged.type });
    });

    it('should emit when the measureType is selected', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: { measureType: ItemMeasureType }[] = [];
      service.measureTypeChanged$.subscribe((v) => emits.push(v));

      // Act
      actions$.next(TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Count }));

      // Assert
      expect(emits[0]).toEqual({ measureType: 'count', type: TakeoffMeasureAction.measureTypeSelected.type });
    });
  });

  describe('takeoffQuantityCleared$', () => {
    it('should emit when count is cleared', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffQuantityCleared$.subscribe(spy);

      // Act
      actions$.next(TakeoffMeasureAction.countCleared());

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit when length is cleared', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffQuantityCleared$.subscribe(spy);

      // Act
      actions$.next(TakeoffMeasureAction.lengthCleared());

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('takeoffStarted$', () => {
    it('should emit when takeoff details have been loaded', () => {
      // Arrange
      const activeTakeoff = <any>{ count: 1, length: 2 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffQuery.getTakeoff, activeTakeoff);
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: ActiveTakeoff[] = [];
      service.takeoffStarted$.subscribe((v) => emits.push(v));

      // Act
      actions$.next(CoreTakeoffAction.detailsLoaded(<any>{ catalog: Catalog.AssemblyLibrary, itemId: '' }));

      // Assert
      expect(emits[0]).toEqual(activeTakeoff);
    });

    it('should NOT continue to emit when takeoff details change after detailsLoaded', () => {
      // Arrange
      const takeoffSubject = new BehaviorSubject(<any>{ count: 1, length: 2 });
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'select').mockReturnValue(takeoffSubject.asObservable());
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: ActiveTakeoff[] = [];
      service.takeoffStarted$.subscribe((v) => emits.push(v));

      // Act
      actions$.next(CoreTakeoffAction.detailsLoaded(<any>{ catalog: Catalog.AssemblyLibrary, itemId: '' }));
      takeoffSubject.next({ count: 2, length: 2 });

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({ count: 1, length: 2 });
    });
  });

  describe('takeoffFinished$', () => {
    it('should emit when the panel is cancelled', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(TakeoffPanelAction.panelCancelled());
      expect(emits.length).toEqual(1);
    });

    it('should emit when the panel is closed', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(TakeoffPanelAction.panelClosed());
      expect(emits.length).toEqual(1);
    });

    it('should emit when takeoff is committed successfully', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());
      expect(emits.length).toEqual(1);
    });

    it('should emit when takeoff is edited successfully', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-123', description: 'desc' }));
      expect(emits.length).toEqual(1);
    });
  });

  describe('takeoffCreated$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffCreated$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());
      expect(emits.length).toEqual(1);
    });
  });

  describe('takeoffError$', () => {
    it('should emit when a takeoff commit fails', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffError$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitFailure());
      expect(emits.length).toEqual(1);
    });
  });

  describe('takeoffSaved$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffSaved$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());
      expect(emits.length).toEqual(1);
    });

    it('should emit when the takeoff edit was successful', () => {
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits = [];
      service.takeoffSaved$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-123', description: 'desc' }));
      expect(emits.length).toEqual(1);
    });
  });

  describe('cancelTakeoff()', () => {
    it('should dispatch cancelTakeoff action', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.cancelTakeoff();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.cancelTakeoff());
    });
  });

  describe('commitTakeoff()', () => {
    it('should dispatch commitTakeoff action', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.commitTakeoff();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.commitTakeoff());
    });
  });

  describe('updateTakeoffCount()', () => {
    it('should dispatch updateTakeoffCount action with quantity', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.updateTakeoffCount(42);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffCount({ quantity: 42 }));
    });
  });

  describe('updateTakeoffLength()', () => {
    it('should dispatch updateTakeoffLength action with quantity', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.updateTakeoffLength(3.14);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffLength({ quantity: 3.14 }));
    });
  });

  describe('descriptionUpdated()', () => {
    it('should dispatch descriptionUpdated action with description', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.descriptionUpdated('New pipe description');

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.descriptionUpdated({ description: 'New pipe description' })
      );
    });
  });

  describe('catalogNumberUpdated()', () => {
    it('should dispatch catalogNumberUpdated action with catalog number', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.catalogNumberUpdated('CAT-001');

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.catalogNumberUpdated({ catalogNumber: 'CAT-001' })
      );
    });
  });

  describe('itemTypeUpdated()', () => {
    it('should dispatch itemTypeUpdated action with item type', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.itemTypeUpdated('Fitting');

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.itemTypeUpdated({ itemType: 'Fitting' }));
    });
  });

  describe('manufacturerUpdated()', () => {
    it('should dispatch manufacturerUpdated action with manufacturer', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.manufacturerUpdated('Acme Corp');

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.manufacturerUpdated({ manufacturer: 'Acme Corp' })
      );
    });
  });

  describe('measureTypeChanged()', () => {
    it('should dispatch measureTypeChanged action with measure type (defaults isLengthAndCount to false)', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.measureTypeChanged(ItemMeasureType.Length);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length, isLengthAndCount: false })
      );
    });

    it('should dispatch measureTypeChanged with isLengthAndCount flag when provided', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.measureTypeChanged(ItemMeasureType.Count, true);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count, isLengthAndCount: true })
      );
    });
  });

  describe('generateNewItemId()', () => {
    it('should dispatch generateNewItemId action', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.generateNewItemId();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.generateNewItemId());
    });
  });
});
