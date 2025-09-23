import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of } from 'rxjs';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffEffects } from './library-takeoff.effects';
import { LibraryTakeoffState, initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

describe('LibraryTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = MockService(LibraryTakeoffDataAccessStateService, {
      contentProviders$: of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffEffects,
        { provide: LibraryTakeoffDataAccessStateService, useFactory: () => mockStateService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState: cloneDeep(initialState) }),
      ],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    [LibraryTakeoffAction.contentSelected, LibraryTakeoffAction.takeoffLibraryContent].forEach((testCaseAction) => {
      it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };

        actions$.next(testCaseAction(selectedContent));

        const effect = TestBed.inject(LibraryTakeoffEffects);
        const emits = [];
        effect.contentLoading$.subscribe((action) => emits.push(action));

        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(selectedContent));
      });
    });
  });

  describe('recommendedContentLoading$', () => {
    it('should dispatch a contentLoading action when recommended content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };

      actions$.next(
        LibraryTakeoffAction.takeoffRecommendedLibraryContent({
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          annotationGroup: { annotations: [{ id: '1' } as Annotation] } as AnnotationGroup,
        })
      );

      const effect = TestBed.inject(LibraryTakeoffEffects);
      const emits = [];
      effect.recommendedContentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(selectedContent));
    });
  });

  describe('loadContent$', () => {
    [LibraryTakeoffAction.contentSelected, LibraryTakeoffAction.takeoffLibraryContent].forEach((testCaseAction) => {
      it('should load additional content details from the correct provider when content has been selected for takeoff', () => {
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jest.fn().mockReturnValue(of({}))
        };

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        // Act
        effect.loadContent$.subscribe();

        // Assert
        expect(expectedProvider.getContentDetails).toHaveBeenCalled();
      });

      it('should dispatch a content details loaded action containing the loaded details', () => {
        const contentDetails = {
          catalog: 'item-catalog',
          itemId: 'item-id',
          catalogNumber: 'cat-no',
          itemDescription: 'component',
          measureType: ItemMeasureType.Count,
          manufacturerName: 'Trimble',
        };

        const expectedProvider = {
          providerKey: 'item-catalog',
          getContentDetails: () => of(contentDetails),
        };

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([expectedProvider] as any);

        const selectedContent = { catalog: 'item-catalog', itemId: 'item-id' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        // Act
        const emits = [];
        effect.loadContent$.subscribe((action) => emits.push(action));

        // Assert
        expect(emits[0]).toEqual(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      });
    });
  });

  describe('loadRecommendedContent$', () => {
    it(`should load additional content details from the correct provider and set the annotation group on the itemProps
    when recommended content has been selected for takeoff`, () => {
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest.fn().mockReturnValue(
          of({
            itemProps: {},
          })
        ),
      };

      const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
      mockStateService.contentProviders$ = of([
        expectedProvider,
        { providerKey: 'other-provider', getContentDetails: () => undefined },
      ] as any);

      const selectedContent = {
        catalog: 'test-catalog',
        itemId: 'item-id-1',
        annotationGroup: { annotations: [{ id: '1' } as Annotation] } as AnnotationGroup,
      };
      actions$.next(LibraryTakeoffAction.takeoffRecommendedLibraryContent(selectedContent));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      // Act
      effect.loadRecommendedContent$.subscribe();

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalled();
    });

    it('should dispatch a content details loaded action containing the loaded details', () => {
      const contentDetails = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'component',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };

      const expectedProvider = {
        providerKey: 'item-catalog',
        getContentDetails: () => of(contentDetails),
      };

      const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
      mockStateService.contentProviders$ = of([expectedProvider] as any);

      const selectedContent = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        annotationGroup: { annotations: [{ id: '1' } as Annotation] } as AnnotationGroup,
      };
      actions$.next(LibraryTakeoffAction.takeoffRecommendedLibraryContent(selectedContent));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.loadRecommendedContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        LibraryTakeoffAction.contentDetailsLoaded({
          content: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            itemDescription: 'component',
            measureType: ItemMeasureType.Count,
            manufacturerName: 'Trimble',
            itemProps: {
              annotationGroup: selectedContent.annotationGroup,
            },
          } as ContentItem,
        })
      );
    });
  });

  describe('takeoffDetails$', () => {
    it('should map content details loaded action into takeoff details loaded action', () => {
      const contentDetails = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'description',
        itemType: 'item-type',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          count: undefined,
          isLinked: false,
          details: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            description: 'description',
            itemType: 'item-type',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          } as any,
        })
      );
    });

    it('should set count to the annotations length and isLinked to true if annotation group in itemProps is not null', () => {
      const contentDetails = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'description',
        itemType: 'item-type',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
        itemProps: { annotationGroup: { annotations: [{ id: '1' }, { id: '2' }] } },
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          count: 2,
          isLinked: true,
          details: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            description: 'description',
            itemType: 'item-type',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          } as any,
        })
      );
    });
  });

  describe('pricingDetails$', () => {
    [undefined, null].forEach((discountMultiplier) => {
      it(`should map content details loaded action into takeoff price loaded action using unitPrice
        when discountMultiplier is ${JSON.stringify(discountMultiplier)}`, () => {
        const contentDetails = {
          unitPrice: 1.12,
          priceQuantity: 100,
          discountMultiplier,
        } as ContentItem;
        actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails }));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.pricingDetails$.subscribe((action) => emits.push(action));

        expect(emits[0]).toEqual(
          CoreTakeoffAction.pricingLoaded({
            price: 1.12,
            priceQuantity: 100,
          })
        );
      });

      [0, 1, 0.5].forEach((discountMultiplier) => {
        it(`should map content details loaded action into takeoff price loaded action using netPrice
            when discountMultiplier is set to ${discountMultiplier}`, () => {
          const netPrice = 1.12 * discountMultiplier;
          const contentDetails = {
            unitPrice: 1.12,
            netPrice,
            priceQuantity: 100,
            discountMultiplier,
          } as ContentItem;
          actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails }));
          const effect = TestBed.inject(LibraryTakeoffEffects);

          const emits = [];
          effect.pricingDetails$.subscribe((action) => emits.push(action));

          expect(emits[0]).toEqual(
            CoreTakeoffAction.pricingLoaded({
              price: netPrice,
              priceQuantity: 100,
            })
          );
        });
      });
    });
  });

  describe('laborDetails$', () => {
    it('should map content details loaded action into takeoff labor loaded action', () => {
      const contentDetails = {
        laborHours: 1.123,
        laborQuantity: 100,
        laborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0,
        },
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.laborDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.laborLoaded({
          labor: 1.123,
          laborQuantity: 100,
          laborValues: {
            [LaborUnits.NECANormal]: 5.0,
            [LaborUnits.NECADifficult]: 6.0,
            [LaborUnits.NECAVeryDifficult]: 7.0,
          },
        })
      );
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action with drawingId from annotation group', () => {
      const takeoffState = {
        ...cloneDeep(initialState),
        contentCatalog: 'Assemblies',
        availableSizes: [{ size: '1x1', unitPrice: 1, laborHours: 0 }],
        itemSize: '1x1',
        installationType: 'installation-type',
        material: 'material',
        color: 'color',
        finish: 'finish',
        upc: '12345',
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 0.5,
        unitPrice: 1.23,
        laborOrigin: LaborOrigin.Trimble,
        laborType: LaborUnits.TrimbleLabor,
      } as LibraryTakeoffState;

      const testDrawingId = 'drawing-123';
      const testAnnotationGroups = [
        { id: 'group1', drawingId: testDrawingId },
        { id: 'group2' }
      ] as AnnotationGroup[];

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(LibraryTakeoffQuery.getLibraryTakeoffState, takeoffState);

      actions$.next(LibraryTakeoffAction.takeoffCommitted({ annotationGroups: testAnnotationGroups }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      const expectedLineItem: Partial<EstimateLineItem> = {
        catalog: Catalog.Assemblies,
        sizeString: '1x1',
        sizes: ['1x1'],
        componentProperties: {
          installationType: 'installation-type',
          material: 'material',
          color: 'color',
          finish: 'finish',
          upc: '12345',
        },
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 0.5,
        unitPrice: 1.23,
        laborOrigin: LaborOrigin.Trimble,
        laborType: LaborUnits.TrimbleLabor,
        drawingId: testDrawingId,
      };

      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({
            estimateLineItem: expectedLineItem,
            annotationGroups: testAnnotationGroups
          })
        )
      );
    });

    it('should dispatch the takeoff orchestrator generateLineItem action with undefined drawingId when no drawing id in annotation group', () => {
      const takeoffState = {
        ...cloneDeep(initialState),
        contentCatalog: 'Assemblies',
        availableSizes: [{ size: '1x1', unitPrice: 1, laborHours: 0 }],
        itemSize: '1x1',
        installationType: 'installation-type',
        material: 'material',
        color: 'color',
        finish: 'finish',
        upc: '12345',
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 0.5,
        unitPrice: 1.23,
        laborOrigin: LaborOrigin.Trimble,
        laborType: LaborUnits.TrimbleLabor,
      } as LibraryTakeoffState;

      const testAnnotationGroups = [
        { id: 'group1' },
        { id: 'group2' }
      ] as AnnotationGroup[];

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(LibraryTakeoffQuery.getLibraryTakeoffState, takeoffState);

      actions$.next(LibraryTakeoffAction.takeoffCommitted({ annotationGroups: testAnnotationGroups }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      const expectedLineItem: Partial<EstimateLineItem> = {
        catalog: Catalog.Assemblies,
        sizeString: '1x1',
        sizes: ['1x1'],
        componentProperties: {
          installationType: 'installation-type',
          material: 'material',
          color: 'color',
          finish: 'finish',
          upc: '12345',
        },
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 0.5,
        unitPrice: 1.23,
        laborOrigin: LaborOrigin.Trimble,
        laborType: LaborUnits.TrimbleLabor,
        drawingId: undefined,
      };

      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({
            estimateLineItem: expectedLineItem,
            annotationGroups: testAnnotationGroups
          })
        )
      );
    });
  });
});
