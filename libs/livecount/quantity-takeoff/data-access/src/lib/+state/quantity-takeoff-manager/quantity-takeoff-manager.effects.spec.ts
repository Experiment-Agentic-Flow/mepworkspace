import { TestBed } from '@angular/core/testing';
import {
  ApplyActivatedProperties,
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
import { PropertyType } from '@hcworkspace/livecount/models/model';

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

  describe('applyActivatedProperties$', () => {
    it('should call quantityTakeoffService.applyActivatedProperties with the correct parameters', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      let service = TestBed.inject(QuantityTakeoffService);
      const applyActivatedPropertiesPayload: ApplyActivatedProperties = {
        estimateId: '123',
        activatedProperties: [
          {
            propertyName: 'Family Name',
            pSetName: 'Trimble Connect Identity Data',
            propertyType: PropertyType.StringValue
          }
        ]
      }
      
      const serviceSpy = jest.spyOn(service, 'applyActivatedProperties').mockReturnValue(of(undefined));
      
      effect.applyActivatedProperties$.subscribe();
      actions$.next(QuantityTakeoffAction.applyActivatedProperties({ applyActivatedProperties: applyActivatedPropertiesPayload }));
      
      expect(serviceSpy).toHaveBeenCalledWith(applyActivatedPropertiesPayload);
    });

    it('should dispatch loadActiveProperties on success', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const applyActivatedPropertiesPayload: ApplyActivatedProperties = {
        estimateId: '123',
        activatedProperties: [
          {
            propertyName: 'Family Name',
            pSetName: 'Trimble Connect Identity Data',
            propertyType: PropertyType.StringValue
          }
        ]
      };
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'applyActivatedProperties').mockReturnValue(of(undefined));
      jest.spyOn(service, 'getActiveProperties').mockReturnValue(of([]));

      effect.applyActivatedProperties$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.applyActivatedProperties({ applyActivatedProperties: applyActivatedPropertiesPayload }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.loadActiveProperties({ estimateId: '123' }));
    });

    it('should dispatch loadActivePropertiesFailure on error', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const applyActivatedPropertiesPayload: ApplyActivatedProperties = {
        estimateId: '123',
        activatedProperties: [
          {
            propertyName: 'Family Name',
            pSetName: 'Trimble Connect Identity Data',
            propertyType: PropertyType.StringValue
          }
        ]
      };
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'applyActivatedProperties').mockReturnValue(throwError('error'));

      effect.applyActivatedProperties$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.applyActivatedProperties({ applyActivatedProperties: applyActivatedPropertiesPayload }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.loadActivePropertiesFailure({ error: 'error' }));
    });
  });

  describe('loadActiveProperties$', () => {
    it('should load active properties', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const estimateId = '123';
      const activeProperties = [{ id: '1', name: 'Property 1' }];
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getActiveProperties').mockReturnValue(of(activeProperties));

      effect.loadActiveProperties$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadActiveProperties({ estimateId }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.loadActivePropertiesSuccess({ activeProperties }));
    });

    it('should handle error when loading active properties', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const estimateId = '123';
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'getActiveProperties').mockReturnValue(throwError('error'));

      effect.loadActiveProperties$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadActiveProperties({ estimateId }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.loadActivePropertiesFailure({ error: 'error' }));
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
