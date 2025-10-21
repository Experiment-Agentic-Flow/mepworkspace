import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cloneDeep } from 'lodash';
import { ReplaySubject, of } from 'rxjs';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { HvacTakeoffEffects } from './hvac-takeoff.effects';
import { HvacTakeoffState, initialState } from './hvac-takeoff.reducer';
import { getHvacTakeoffState } from './hvac-takeoff.selectors';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { HVACContentProviderFactory } from '../services/hvac-content-provider-factory';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';

describe('HvacTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;
  const featureFlagsApiStub = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        HVACContentProviderFactory,
        HvacTakeoffEffects,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),

      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(HvacTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(HvacTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(selectedContent));
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the generateLineItem action with drawingId when first annotation group has a drawingId', () => {
      const takeoffState = {
        ...cloneDeep(initialState),
        catalog: 'catalog',
      } as HvacTakeoffState;

      const testDrawingId = 'drawing-123';
      const testAnnotationGroups = [
        { id: 'group1', drawingId: testDrawingId }, 
        { id: 'group2' }
      ] as AnnotationGroup[];
      
      const testEstimateLineItem = <any>{
        catalog: 'Custom',
      }
      
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(getHvacTakeoffState, takeoffState);

      actions$.next(HvacTakeoffAction.takeoffCommitted({ annotationGroups: testAnnotationGroups }));
      const effect = TestBed.inject(HvacTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({ 
            estimateLineItem: expect.objectContaining({
              catalog: 'Custom',
              drawingId: testDrawingId
            }), 
            annotationGroups: testAnnotationGroups 
          })
      ));
      
      expect(emits[0].estimateLineItem.drawingId).toBe(testDrawingId);
    });

    it('should dispatch the generateLineItem action without drawingId when annotation groups have no drawingId', () => {
      const takeoffState = {
        ...cloneDeep(initialState),
        catalog: 'catalog',
      } as HvacTakeoffState;

      const testAnnotationGroups = [{ id: 'group1' }, { id: 'group2' }] as AnnotationGroup[];
      const testEstimateLineItem = <any>{
        catalog: 'Custom',
      }
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(getHvacTakeoffState, takeoffState);

      actions$.next(HvacTakeoffAction.takeoffCommitted({ annotationGroups: testAnnotationGroups }));
      const effect = TestBed.inject(HvacTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({ 
            estimateLineItem: testEstimateLineItem, 
            annotationGroups: testAnnotationGroups 
          })
      ));
      
      expect(emits[0].estimateLineItem.drawingId).toBeUndefined();
    });
  });

  describe('loadContent$', () => {
    [HvacTakeoffAction.contentSelected].forEach((testCaseAction) => {
      it('should load additional content details from the correct provider when content has been selected for takeoff', () => {
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jest.fn(() => of({})),
        };

        const mockStateService = TestBed.inject(HVACContentProviderFactory);
        mockStateService.hvacContentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(HvacTakeoffEffects);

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

        const mockStateService = TestBed.inject(HVACContentProviderFactory);
        mockStateService.hvacContentProviders$ = of([expectedProvider] as any);

        const selectedContent = { catalog: 'item-catalog', itemId: 'item-id' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(HvacTakeoffEffects);

        // Act
        const emits = [];
        effect.loadContent$.subscribe((action) => emits.push(action));

        // Assert
        expect(emits[0]).toEqual(HvacTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      });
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
      actions$.next(HvacTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(HvacTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            description: 'description',
            measureType: ItemMeasureType.Count,
          } as any,
        })
      );
    });
  });
});
