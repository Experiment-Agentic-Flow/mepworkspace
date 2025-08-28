import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import * as CoreTakeoffAction from './core-takeoff.actions';
import { CoreTakeoffFacade } from './core-takeoff.facade';
import * as TakeoffSelectors from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel/takeoff-panel.selectors';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('CoreTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [CoreTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.restoreAllMocks();
  });

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff', () => {
      const activeTakeoff = <any>{
        count: 1,
        length: 2,
        measureType: ItemMeasureType.Length,
      };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(activeTakeoff);
    });

    it('should emit when there is no currently active takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, null);

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(null);
    });
  });

  describe('measureTypeChanged$', () => {
    it('should emit when the measureType is changed', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count }));

      expect(emits[0]).toEqual({ measureType: 'count', type: CoreTakeoffAction.measureTypeChanged.type });
    });

    it('should emit when the measureType is selected', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Count }));

      expect(emits[0]).toEqual({ measureType: 'count', type: TakeoffMeasureAction.measureTypeSelected.type });
    });
  });

  describe('contentLoadFailed$', () => {
    [true, false].forEach((testCase) => {
      it('should return the contentLoadFailed from takeoff-panel state', (done) => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(TakeoffPanelQuery.getContentLoadFailed, testCase);

        subject.contentLoadFailed$.subscribe((value) => {
          expect(value).toEqual(testCase);
          done();
        });
      });
    });
  });

  describe('takeoffStarted$', () => {
    it('should emit when takeoff details have been loaded', () => {
      const activeTakeoff = <any>{ count: 1, length: 2 };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        CoreTakeoffAction.detailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      expect(emits[0]).toEqual(activeTakeoff);
    });

    describe('takeoffFinished$', () => {
      it('should emit when the panel is cancelled', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(TakeoffPanelAction.panelCancelled());

        expect(emits.length).toEqual(1);
      });

      it('should emit when the panel is closed', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(TakeoffPanelAction.panelClosed());

        expect(emits.length).toEqual(1);
      });

      it('should emit when takeoff is commited successfully', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

        expect(emits.length).toEqual(1);
      });

      it('should emit when takeoff is edited successfully', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(CoreTakeoffAction.takeoffEditSuccess());

        expect(emits.length).toEqual(1);
      });
    });

    it('should NOT continue to emit when takeoff details change', () => {
      const takeofSubject = new BehaviorSubject(<any>{ count: 1, length: 2 });

      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'select').mockReturnValue(takeofSubject.asObservable());

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        CoreTakeoffAction.detailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      takeofSubject.next({ count: 2, length: 2 });

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({ count: 1, length: 2 });
    });
  });

  describe('takeoffSuccess$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

      expect(emits.length).toEqual(1);
    });
  });

  describe('takeoffSaveSuccess$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffSaveSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

      expect(emits.length).toEqual(1);
    });

    it('should emit when the takeoff edit was successful', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffSaveSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(CoreTakeoffAction.takeoffEditSuccess());

      expect(emits.length).toEqual(1);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should dispatch an action to update the takeoff count', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.updateTakeoffCount(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));
    });
  });

  describe('updateTakeoffLength', () => {
    it('should dispatch an action to update the takeoff length', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.updateTakeoffLength(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffLength({ quantity: 1 }));
    });
  });

  describe('measureTypeChanged', () => {
    it('should dispatch an action to update the measureType with isLengthAndCount defaulting to false when not specified', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.measureTypeChanged(ItemMeasureType.Count);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count, isLengthAndCount: false })
      );
    });

    it('should dispatch an action to update the measureType with isLengthAndCount set to the value when specified', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.measureTypeChanged(ItemMeasureType.Length, true);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length, isLengthAndCount: true })
      );
    });
  });

  describe('cancelTakeoff', () => {
    it('should dispatch an action to cancel takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.cancelTakeoff();

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.cancelTakeoff());
    });
  });

  describe('commitTakeoff', () => {
    it('should dispatch an action to commit takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();
      const mockAnnotationGroups = [{ id: 'group1' } as AnnotationGroup, { id: 'group2' } as AnnotationGroup];

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.commitTakeoff(mockAnnotationGroups);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.commitTakeoff({ annotationGroups: mockAnnotationGroups })
      );
    });
  });

  describe('catalogNumberUpdated', () => {
    it('should dispatch an action to update catalog number', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const catalogNumber = '1234';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.catalogNumberUpdated(catalogNumber);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.catalogNumberUpdated({ catalogNumber }));
    });
  });

  describe('descriptionUpdated', () => {
    it('should dispatch an action to update description', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const description = 'desc';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.descriptionUpdated(description);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.descriptionUpdated({ description }));
    });
  });

  describe('itemTypeUpdated', () => {
    it('should dispatch an action to update item type', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const itemType = 'itemType';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.itemTypeUpdated(itemType);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.itemTypeUpdated({ itemType }));
    });
  });

  describe('manufacturerUpdated', () => {
    it('should dispatch an action to update manufacturer', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const manufacturer = 'manufacturer';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.manufacturerUpdated(manufacturer);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.manufacturerUpdated({ manufacturer }));
    });
  });

  describe('generateNewItemId', () => {
    it('should dispatch an action to generate a new item id', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.generateNewItemId();

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.generateNewItemId());
    });
  });

  describe('setGraphicalTakeoff', () => {
    it('should set the graphicalTakeoff signal to true when true is passed', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);

      subject.setGraphicalTakeoff(true);

      expect(subject.graphicalTakeoff()).toBe(true);
    });

    it('should set the graphicalTakeoff signal to false when false is passed', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.graphicalTakeoff.set(true);

      subject.setGraphicalTakeoff(false);

      expect(subject.graphicalTakeoff()).toBe(false);
    });
  });
});
