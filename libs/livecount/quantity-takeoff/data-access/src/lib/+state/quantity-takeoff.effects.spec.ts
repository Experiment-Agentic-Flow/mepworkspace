import { TestBed } from '@angular/core/testing';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { QuantityTakeoffService } from '../services/quantity-takeoff.service';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import { initialQuantitiesState } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { QuantityTakeoffEffects } from './quantity-takeoff.effects';
import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffState } from './quantity-takeoff.reducer';
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';

describe('QuantityTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;
  let featureState: QuantityTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep({
      id: { value: null },
      quantityTakeoffItemDetails: { ...initialDetailState },
      quantityTakeoffPanel: { ...initialPanelState },
      quantityTakeoffItemQuantities: { ...initialQuantitiesState },
    } as QuantityTakeoffState);
    actions$ = new ReplaySubject(1);

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
      addTakeoffItem() {
        return of(undefined);
      },
    });

    const stateServiceStub: StateService = {
      selectedEstimateId$: of(''),
      accessToken$: of(''),
    };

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
        QuantityTakeoffEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: {
            [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
          },
        }),
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(QuantityTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('addTakeoff$', () => {
    it('should get data from store and make a service call to add takeoff item and return takeoff data if service call returns true', () => {
      const effect = TestBed.inject(QuantityTakeoffEffects);
      const stateService = TestBed.inject(StateService);
      const emits = [];
      stateService.selectedEstimateId$ = of('est_1234');
      featureState.id.value = '1';
      featureState.quantityTakeoffItemDetails = {
        itemDescription: 'item 1',
        itemType: 'other',
        referenceId: 'referenceId',
        jobModelId: 'jobModelId',
        parentId: 'parentId',
      };
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
          return of({
            id: '1',
            itemDescription: 'item 1',
            origin: OriginType.manual.toString(),
          } as QuantityTakeoffItem);
        }
      });

      const quantityTakeoffItem = <QuantityTakeoffItem>{
        id: '1',
        itemDescription: 'item 1',
        origin: OriginType.manual.toString(),
        itemType: 'other',
        parentId: 'parentId',
        referenceId: 'referenceId',
        jobModelId: 'jobModelId',
        count: undefined,
        length: undefined,
        width: undefined,
        height: undefined,
        netVolume: undefined,
        grossVolume: undefined,
        bottomSurfaceArea: undefined,
        topSurfaceArea: undefined,
        endsSurfaceArea: undefined,
        referenceSideOpeningSurfaceArea: undefined,
        oppositeReferenceSideOpeningSurfaceArea: undefined,
        perimeter: undefined,
        edgePerimeter: undefined,
        edgeSurfaceArea: undefined,
        holeCount: undefined,
        holePerimeter: undefined,
        holeSurfaceArea: undefined,
        referenceSideSurfaceArea: undefined,
        oppositeReferenceSideSurfaceArea: undefined,
        verticalSurfaceArea: undefined,
        elementSurfaceArea: undefined,
        floorSurfaceArea: undefined,
        treadSurfaceArea: undefined,
        sideSurfaceArea: undefined,
        activeQuantity: undefined,
        inActiveQuantityName: undefined,
        annotationGroups: [],
        estimateId: '',
      };
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'addTakeoffItem').mockReturnValue(of(true));

      effect.addTakeoff$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.commitQuantityTakeoff);
      expect(emits[0]).toEqual(QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: quantityTakeoffItem }));
    });
    it('should get data from store and make a service call to add takeoff item and return null if service call returns false', () => {
      const effect = TestBed.inject(QuantityTakeoffEffects);
      const stateService = TestBed.inject(StateService);
      const emits = [];
      stateService.selectedEstimateId$ = of('est_1234');
      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
          return of({
            id: '1',
            itemDescription: 'item 1',
            origin: OriginType.manual.toString(),
          } as QuantityTakeoffItem);
        }
      });
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'addTakeoffItem').mockReturnValue(of(false));

      effect.addTakeoff$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.commitQuantityTakeoff);
      expect(emits[0]).toEqual(QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: null }));
    });
    it('should emit error on failure', () => {
      const effect = TestBed.inject(QuantityTakeoffEffects);
      const stateService = TestBed.inject(StateService);
      const emits = [];

      stateService.selectedEstimateId$ = of('est_1234');

      const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
          return of({} as QuantityTakeoffItem);
        }
      });
      let service = TestBed.inject(QuantityTakeoffService);
      let spy = jest.spyOn(service, 'addTakeoffItem').mockReturnValue(throwError('error'));
      effect.addTakeoff$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.commitQuantityTakeoff);

      expect(spy).toHaveBeenCalled();
      expect(effect.addTakeoff$).toBeObservable(
        hot('a', {
          a: QuantityTakeoffAction.quantityTakeoffCommitFailure(),
        })
      );
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
