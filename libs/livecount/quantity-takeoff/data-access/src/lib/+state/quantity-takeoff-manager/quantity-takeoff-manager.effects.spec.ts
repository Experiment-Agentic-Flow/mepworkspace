import { EMPTY, ReplaySubject, of, throwError } from 'rxjs';
import { QuantityTakeoffManagerEffects } from './quantity-takeoff-manager.effects';
import { MockService } from 'ng-mocks';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Action, Store } from '@ngrx/store';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import * as quantityTakeoffQuery from './quantity-takeoff-manager.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { cold, hot } from 'jasmine-marbles';
import { QUANTITY_TAKEOFF_FEATURE_KEY } from '../quantity-takeoff.reducer';

describe('QuantityTakeoffManagerEffects', () => {
    let actions$: ReplaySubject<Action>;
    let featureState: QuantityTakeoffManagerState;
    
    beforeEach(() => {
        featureState = cloneDeep({
            selectedRowTakeoffItem: undefined,
            updatedItemType: undefined,
            isTakeoffManagerLoaded: false,
            isTakeoffItemDeleted: undefined,
          });
        actions$ = new ReplaySubject(1);

        const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
            deleteTakeoffItems() {
                return of(['item1', 'item2']);
            },
         });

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
                QuantityTakeoffManagerEffects,
                        provideMockActions(() => actions$),
                provideMockStore({
                    initialState: {
                        [QUANTITY_TAKEOFF_FEATURE_KEY]: featureState,
                      }
                }),
                { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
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

          const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
          spyOn(store, 'select').and.callFake((selector) => {
            if (selector === quantityTakeoffQuery.getIsTakeoffItemDeleted) {
              return of(true);
            }
          });

          let service = TestBed.inject(QuantityTakeoffService);
          spyOn(service, 'deleteTakeoffItems').and.returnValue(of(['item1', 'item2']));

          effect.deleteTakeoffItem$.subscribe((action) => emits.push(action));
          actions$.next(QuantityTakeoffAction.itemDelete);

          expect(emits[0]).toEqual(
            QuantityTakeoffAction.itemDeleteSuccess({annotationtakeoffids: ['item1', 'item2']})
          );
        });

        it('should emit error on failure', () => {
            const effect = TestBed.inject(QuantityTakeoffManagerEffects);
            const emits = [];
            const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
            spyOn(store, 'select').and.callFake((selector) => {
                if (selector === quantityTakeoffQuery.getIsTakeoffItemDeleted) {
                    return of(false);
                }
            });
            let service = TestBed.inject(QuantityTakeoffService);
            let spy = spyOn(service, 'deleteTakeoffItems' ).and.returnValue(throwError('error'));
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

    afterAll(() => {
        TestBed.resetTestingModule();
    });
});