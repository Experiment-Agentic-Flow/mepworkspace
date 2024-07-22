import { EMPTY, ReplaySubject, of, throwError } from 'rxjs';
import { QuantityTakeoffEffects } from './quantity-takeoff.effects';
import { MockService } from 'ng-mocks';
import { QuantityTakeoffService } from '../services/quantity-takeoff.service';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Action, Store } from '@ngrx/store';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { StateService } from '../application-services/state.service';
import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffState } from './quantity-takeoff.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { initialQuantitiesState } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';
import { cold, hot } from 'jasmine-marbles';

describe('QuantityTakeoffEffects', () => {
    let actions$: ReplaySubject<Action>;
    let featureState: QuantityTakeoffState;
    
    beforeEach(() => {
        featureState = cloneDeep({
            id: { value: null },
            quantityTakeoffItemDetails: { ...initialDetailState },
            quantityTakeoffPanel: { ...initialPanelState },
            quantityTakeoffItemQuantities: { ...initialQuantitiesState },
          });
        actions$ = new ReplaySubject(1);

        const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
            addTakeoffItem() {
                return of({} as QuantityTakeoffItem);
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
                }
              }),
            ],
            providers: [
                QuantityTakeoffEffects,
                        provideMockActions(() => actions$),
                provideMockStore({
                    initialState: {
                        [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
                      }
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
        it('should get data from store and make a service call to add takeoff item', () => {
          const effect = TestBed.inject(QuantityTakeoffEffects);
          const stateService = TestBed.inject(StateService);
          const emits = [];

          stateService.selectedEstimateId$ = of('est_1234');

          const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
          spyOn(store, 'select').and.callFake((selector) => {
            if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
              return of({} as QuantityTakeoffItem);
            }
          });

          const quantityTakeoffItem = <QuantityTakeoffItem>{ id: '1', itemDescription: 'item 1' , origin : OriginType.manual.toString() };

          let service = TestBed.inject(QuantityTakeoffService);
          spyOn(service, 'addTakeoffItem').and.returnValue(of(quantityTakeoffItem));

          effect.addTakeoff$.subscribe((action) => emits.push(action));
          actions$.next(QuantityTakeoffAction.commitQuantityTakeoff);

          expect(emits[0]).toEqual(
            QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: quantityTakeoffItem })
          );
        });

        it('should emit error on failure', () => {
            const effect = TestBed.inject(QuantityTakeoffEffects);
            const stateService = TestBed.inject(StateService);
            const emits = [];

            stateService.selectedEstimateId$ = of("est_1234");

            const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
            spyOn(store, 'select').and.callFake((selector) => {
                if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
                    return of({} as QuantityTakeoffItem);
                }
            });
            let service = TestBed.inject(QuantityTakeoffService);
            let spy = spyOn(service, 'addTakeoffItem' ).and.returnValue(throwError('error'));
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