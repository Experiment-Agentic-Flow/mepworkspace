import { TestBed } from '@angular/core/testing';
import {
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  RestoreTakeoffQuantity,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { QUANTITY_TAKEOFF_FEATURE_KEY } from '../quantity-takeoff.reducer';
import * as QuantityTakeoffAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerEffects } from './quantity-takeoff-manager.effects';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import * as quantityTakeoffQuery from './quantity-takeoff-manager.selectors';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';

describe('QuantityTakeoffManagerEffects', () => {
  let actions$: ReplaySubject<Action>;
  let featureState: QuantityTakeoffManagerState;
  let mepToastService: MepToastService;

  beforeEach(() => {
    featureState = cloneDeep({
      selectedRowTakeoffItem: undefined,
      updatedItemType: undefined,
      isTakeoffManagerLoaded: false,
      isTakeoffItemDeleted: undefined,
    } as any);
    actions$ = new ReplaySubject(1);

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService);

    mepToastService = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffManagerEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: {
            [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
          },
        }),
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceStub },
        { provide: MepToastService, useValue: mepToastService },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(QuantityTakeoffManagerEffects);
    expect(subject).toBeTruthy();
  });

  describe('deleteTakeoff$', () => {
    it('should remove data from store and make a service call to delete takeoff item', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'deleteTakeoffItem').mockReturnValue(of(['item1', 'item2']));

      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getIsTakeoffItemDeleted) {
          return of(true);
        }
      });

      effect.deleteTakeoffItem$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.itemDelete);

      expect(emits[0]).toEqual(QuantityTakeoffAction.itemDeleteSuccess({ quantityTakeoffIds: ['item1', 'item2'] }));
    });

    it('should emit error on failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getIsTakeoffItemDeleted) {
          return of(false);
        }
      });
      let service = TestBed.inject(QuantityTakeoffService);
      let spy = jest.spyOn(service, 'deleteTakeoffItem').mockReturnValue(throwError('error'));
      effect.deleteTakeoffItem$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.itemDelete);

      expect(spy).toHaveBeenCalled();
      expect(effect.deleteTakeoffItem$).toBeObservable(
        hot('a', {
          a: QuantityTakeoffAction.itemDeleteFailed(),
        })
      );
    });
  });

  describe('highlight3DObjects$', () => {
    it('should make a service call to fetch the 3D model indices and to highlight the corresponding 3D objects', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: '3D Model',
        parentId: null,
      } as QuantityTakeoffItem;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of({ id: '1', itemDescription: 'item', itemType: 'other' });
        }
      });

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getModel3DIndicesAssociatedWithTakeoffItem').mockReturnValue(of([1, 2, 3]));

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.set3DObjectsToHighlight({ value: [1, 2, 3] }));
    });

    it('should make a service call to fetch the 3D model indices and to highlight the corresponding 3D objects for varies origin', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: 'Varies',
        parentId: null,
      } as QuantityTakeoffItem;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of({ id: '1', itemDescription: 'item', itemType: 'other' });
        }
      });

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getModel3DIndicesAssociatedWithTakeoffItem').mockReturnValue(of([1, 2, 3]));

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.set3DObjectsToHighlight({ value: [1, 2, 3] }));
    });

    it('should emit error on failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: '3D Model',
        parentId: null,
      } as QuantityTakeoffItem;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of({ id: '1', itemDescription: 'item', itemType: 'other' });
        }
      });

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getModel3DIndicesAssociatedWithTakeoffItem').mockReturnValue(throwError('error'));

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      expect(effect.highlight3DObjects$).toBeObservable(
        hot('a', {
          a: QuantityTakeoffAction.clear3DObjectsToHighlight(),
        })
      );
    });

    it('should highlight the 3D object if the row is not a parent', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: '3D Model',
        parentId: 'id',
        model3DItemIdIndex: { idx: 1 },
      } as QuantityTakeoffItem;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of({ id: '1', itemDescription: 'item', itemType: 'other' });
        }
      });

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.set3DObjectsToHighlight({ value: [1] }));
    });

    it('should clear the 3D objects to highlight if the row is undefined', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of(undefined);
        }
      });

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: undefined }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.clear3DObjectsToHighlight());
    });

    it('should clear the 3D objects to highlight if the row origin is manual', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      const row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: 'Manual',
        parentId: 'id',
      } as QuantityTakeoffItem;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getSelectedRowItem) {
          return of({ id: '1', itemDescription: 'item', itemType: 'other' });
        }
      });

      effect.highlight3DObjects$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.clear3DObjectsToHighlight());
    });
  });

  it('should restore the quantity', () => {
    const effect = TestBed.inject(QuantityTakeoffManagerEffects);
    const emits = [];
    const restoreRequest: RestoreTakeoffQuantity = { id: '1', fieldName: 'count', updatedQtyValue: '10' };

    let service = TestBed.inject(QuantityTakeoffService);
    jest.spyOn(service, 'restoreTakeoffQuantity').mockReturnValue(of(true));

    effect.restoreQuantity$.subscribe((action) => emits.push(action));
    actions$.next(QuantityTakeoffAction.restoreQuantity({ restoreRequest }));

    expect(emits[0]).toEqual(QuantityTakeoffAction.restoreQuantitySuccess({ restoreStatus: true }));
  });

  describe('drawingSelected$', () => {
    it('should set drawing selected to true', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      effect.drawingSelected$.subscribe((action) => emits.push(action));
      actions$.next(DrawingsEvents.drawingSelected);
      expect(emits[0]).toEqual(QuantityTakeoffAction.setDrawingSelected({ drawingSelected: true }));
    });
  });
  describe('loadPsetDefinitions$', () => {
    it('should dispatch loadPsetDefinitionsSuccess with pset definitions when service call succeeds', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const connectFileIds = ['file1', 'file2'];
      const mockPsetDefinitions = [
        { id: 'pset1', name: 'PSet 1' },
        { id: 'pset2', name: 'PSet 2' }
      ];
      
      const service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getPsetDefinitions').mockReturnValue(of(mockPsetDefinitions));
      
      effect.loadPsetDefinitions$.subscribe(action => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadPsetDefinitions({ connectFileIds }));
      
      expect(service.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.loadPsetDefinitionsSuccess({ 
          psetDefinitions: mockPsetDefinitions 
        })
      );
    });
    
    it('should dispatch loadPsetDefinitionsFailure when service call fails', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const connectFileIds = ['file1', 'file2'];
      const mockError = new Error('Failed to load PSet definitions');
      
      const service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getPsetDefinitions').mockReturnValue(throwError(mockError));
      
      effect.loadPsetDefinitions$.subscribe(action => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadPsetDefinitions({ connectFileIds }));
      
      expect(service.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.loadPsetDefinitionsFailure({ error: mockError })
      );
    });
    
    it('should be observable that emits success action', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const connectFileIds = ['file1', 'file2'];
      const mockPsetDefinitions = [
        { id: 'pset1', name: 'PSet 1' },
        { id: 'pset2', name: 'PSet 2' }
      ];
      
      const service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getPsetDefinitions').mockReturnValue(of(mockPsetDefinitions));
      
      actions$.next(QuantityTakeoffAction.loadPsetDefinitions({ connectFileIds }));
      
      expect(effect.loadPsetDefinitions$).toBeObservable(
        hot('a', {
          a: QuantityTakeoffAction.loadPsetDefinitionsSuccess({ 
            psetDefinitions: mockPsetDefinitions 
          })
        })
      );
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
