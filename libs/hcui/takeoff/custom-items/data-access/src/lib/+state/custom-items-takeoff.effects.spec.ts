import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import * as createCustomItemPanelActions from './create-custom-item-panel/create-custom-item-panel.actions';
import * as customItemTakeoffPanelActions from './custom-items-takeoff-panel/custom-items-takeoff-panel.actions';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffEffects } from './custom-items-takeoff.effects';
import { CustomItemsTakeoffState, initialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffQuery from './custom-items-takeoff.selectors';

describe('CustomItemsTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [CustomItemsTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState })],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a CoreTakeoffAction.takeoffContentLoading action when content has been selected for takeoff', () => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
      } as EstimateLineItem;

      actions$.next(CustomItemsTakeoffSearchActions.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading({ catalog: content.catalog, itemId: content.itemId }));
    });
  });

  describe('loadContent$', () => {
    it('should dispatch a CoreTakeoffAction.takeoffDetailsLoaded action with mapped content details form action EstimateLineItem object', () => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
      } as EstimateLineItem;

      actions$.next(CustomItemsTakeoffSearchActions.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: 'Custom',
            catalogNumber: 'cat-no',
            description: 'assembly',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          },
        })
      );
    });
  });

  describe('createCustomItem$', () => {
    it('should dispatch a CoreTakeoffAction.takeoffContentLoading action when create new custom item', () => {
      actions$.next(CustomItemsTakeoffSearchActions.createCustomItem());
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.createCustomItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading({ catalog: Catalog.Custom, itemId: '' }));
    });
  });

  describe('loadContentCreateCustomItem$', () => {
    it('should dispatch a CoreTakeoffAction.takeoffDetailsLoaded action with the default values', () => {
      actions$.next(CustomItemsTakeoffSearchActions.createCustomItem());
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadContentCreateCustomItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: 'Custom',
            catalogNumber: '',
            description: '',
            itemId: '',
            measureType: ItemMeasureType.Count,
            manufacturer: '',
            itemType: '',
          },
        })
      );
    });
  });

  describe('loadingRecommendedCustomItem$', () => {
    it('should dispatch a CoreTakeoffAction.contentLoading action when content has been selected for takeoff', () => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
      } as EstimateLineItem;

      const annotationGroup = {
        id: 'id',
        annotations: [<Annotation>{ id: '111', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const annotationCount = annotationGroup?.annotations.length;

      actions$.next(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.loadingRecommendedCustomItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading({ catalog: content.catalog, itemId: content.itemId }));
    });
  });

  describe('loadRecommendedCustomItem$', () => {
    it('should dispatch a CoreTakeoffAction.detailsLoaded action with mapped content details form action EstimateLineItem object with annotationGroup', fakeAsync(() => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
      } as EstimateLineItem;

      const annotationGroup = {
        id: 'id',
        annotations: [<Annotation>{ id: '111', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const annotationCount = annotationGroup?.annotations.length;

      actions$.next(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadRecommendedCustomItem$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: undefined,
          isLinked: true,
          details: {
            catalog: 'Custom',
            catalogNumber: 'cat-no',
            description: 'assembly',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          },
        })
      );
    }));

    it('should dispatch a CoreTakeoffAction.detailsLoaded action with mapped content details form action EstimateLineItem object without annotationGroup', fakeAsync(() => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
      } as EstimateLineItem;

      const annotationGroup = undefined;
      const annotationCount = annotationGroup?.annotations.length;

      actions$.next(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadRecommendedCustomItem$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          count: undefined,
          length: undefined,
          isLinked: false,
          details: {
            catalog: 'Custom',
            catalogNumber: 'cat-no',
            description: 'assembly',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          },
        })
      );
    }));
  });

  describe('pricingDetails$', () => {
    it('should map content details loaded action into takeoff price loaded action', fakeAsync(() => {
      const content = {
        unitPrice: 1.12,
        priceQuantity: 100,
      } as EstimateLineItem;
      actions$.next(CustomItemsTakeoffSearchActions.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.pricingDetails$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.pricingLoaded({
          price: 1.12,
          priceQuantity: 100,
        })
      );
    }));

    it('should map recommended content details loaded action into takeoff price loaded action', fakeAsync(() => {
      const content = {
        unitPrice: 1.12,
        priceQuantity: 100,
      } as EstimateLineItem;

      const annotationGroup = {
        id: 'id',
        annotations: [<Annotation>{ id: '111', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const annotationCount = annotationGroup?.annotations.length;

      actions$.next(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.pricingDetails$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.pricingLoaded({
          price: 1.12,
          priceQuantity: 100,
        })
      );
    }));
  });

  describe('laborDetails$', () => {
    it('should map content details loaded action into takeoff labor loaded action', fakeAsync(() => {
      const content = {
        labor: 1.123,
        laborQuantity: 100,
      } as EstimateLineItem;
      actions$.next(CustomItemsTakeoffSearchActions.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.laborDetails$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.laborLoaded({
          labor: 1.123,
          laborQuantity: 100,
        })
      );
    }));

    it('should map recommended content details loaded action into takeoff labor loaded action', fakeAsync(() => {
      const content = {
        labor: 1.123,
        laborQuantity: 100,
      } as EstimateLineItem;

      const annotationGroup = {
        id: 'id',
        annotations: [<Annotation>{ id: '111', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const annotationCount = annotationGroup?.annotations.length;

      actions$.next(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.laborDetails$.subscribe((action) => emits.push(action));
      tick(100);

      expect(emits[0]).toEqual(
        CoreTakeoffAction.laborLoaded({
          labor: 1.123,
          laborQuantity: 100,
        })
      );
    }));
  });

  describe('generateLineItem$', () => {
    [createCustomItemPanelActions.takeoffCommitted, customItemTakeoffPanelActions.takeoffCommitted].forEach(
      (commitAction) => {
        it('should dispatch the takeoff orchestrator generateLineItem action with annotationGroups and drawingId when provided', () => {
          const store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffState>;
          jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === CustomItemsTakeoffQuery.getCustomItemsTakeoffState) {
              return of({
                contentSize: '123DIM',
                sizeDimensions: ['1', '2', '3'],
                contentCatalog: 'catalog',
              } as CustomItemsTakeoffState);
            }
          });

          const testDrawingId = 'test-drawing-id-123';
          const annotationGroups = [
            {
              id: 'id',
              annotations: [{ id: '111', type: 'circle' } as Annotation],
              drawingId: testDrawingId,
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
            } as AnnotationGroup,
          ];

          actions$.next(commitAction({ annotationGroups }));
          const effect = TestBed.inject(CustomItemsTakeoffEffects);

          const emits = [];
          effect.generateLineItem$.subscribe((action) => emits.push(action));

          expect(emits[0]).toEqual(
            TakeoffOrchestratorAction.generateLineItem({
              estimateLineItem: {
                sizeString: '123DIM',
                sizes: ['1', '2', '3'],
                catalog: <Catalog>'catalog',
                drawingId: testDrawingId,
              },
              annotationGroups,
            })
          );
        });

        it('should dispatch the takeoff orchestrator generateLineItem action without drawingId when annotationGroups are not provided', () => {
          const store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffState>;
          jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === CustomItemsTakeoffQuery.getCustomItemsTakeoffState) {
              return of({
                contentSize: '123DIM',
                sizeDimensions: ['1', '2', '3'],
                contentCatalog: 'catalog',
              } as CustomItemsTakeoffState);
            }
          });

          actions$.next(commitAction({ annotationGroups: undefined }));
          const effect = TestBed.inject(CustomItemsTakeoffEffects);

          const emits = [];
          effect.generateLineItem$.subscribe((action) => emits.push(action));

          expect(emits[0]).toEqual(
            TakeoffOrchestratorAction.generateLineItem({
              estimateLineItem: {
                sizeString: '123DIM',
                sizes: ['1', '2', '3'],
                catalog: <Catalog>'catalog',
                drawingId: undefined,
              },
              annotationGroups: undefined,
            })
          );
        });

        it('should dispatch the takeoff orchestrator generateLineItem action with undefined drawingId when annotationGroups have no drawingId', () => {
          const store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffState>;
          jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === CustomItemsTakeoffQuery.getCustomItemsTakeoffState) {
              return of({
                contentSize: '123DIM',
                sizeDimensions: ['1', '2', '3'],
                contentCatalog: 'catalog',
              } as CustomItemsTakeoffState);
            }
          });

          const annotationGroups = [
            {
              id: 'id',
              annotations: [{ id: '111', type: 'circle' } as Annotation],
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
            } as AnnotationGroup,
          ];

          actions$.next(commitAction({ annotationGroups }));
          const effect = TestBed.inject(CustomItemsTakeoffEffects);

          const emits = [];
          effect.generateLineItem$.subscribe((action) => emits.push(action));

          expect(emits[0]).toEqual(
            TakeoffOrchestratorAction.generateLineItem({
              estimateLineItem: {
                sizeString: '123DIM',
                sizes: ['1', '2', '3'],
                catalog: <Catalog>'catalog',
                drawingId: undefined,
              },
              annotationGroups,
            })
          );
        });
      }
    );
  });
});
