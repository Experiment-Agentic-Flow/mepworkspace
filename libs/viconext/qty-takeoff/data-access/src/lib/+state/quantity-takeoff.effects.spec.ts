import { EMPTY, ReplaySubject, of } from 'rxjs';
import { QuantityTakeoffEffects } from './quantity-takeoff.effects';
import { MockService } from 'ng-mocks';
import { QuantityTakeoffService } from '../services/quantity-takeoff.service';
import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Action, Store } from '@ngrx/store';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { StateService } from "@hcworkspace/viconext/qty-takeoff/feature";

describe('QuantityTakeoffEffects', () => {
    let actions$: ReplaySubject<Action>;

    beforeEach(() => {
        actions$ = new ReplaySubject(1);

        const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
            addTakeoffItem() {
                return EMPTY;
            },
        });

        const stateServiceStub: StateService = {
            selectedEstimateId$: of(''),
        };

        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            providers: [
                QuantityTakeoffEffects,
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                provideMockActions(() => actions$),
                provideMockStore({}),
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

            stateService.selectedEstimateId$ = of("est_1234");

            const store = TestBed.inject(Store) as MockStore<QuantityTakeoffItem>;
            spyOn(store, 'select').and.callFake((selector) => {
                if (selector === quantityTakeoffQuery.getQuantityTakeoff) {
                    return of({} as QuantityTakeoffItem);
                }
            });
            actions$.next(QuantityTakeoffAction.commitQuantityTakeoff);

            const emits = [];
            effect.addTakeoff$.subscribe((action) => emits.push(action));

            expect(emits[0]).toEqual(jasmine.objectContaining(QuantityTakeoffAction.quantityTakeoffCommitSuccess({} as any)));
        });
    });

    afterAll(() => {
        TestBed.resetTestingModule();
    });
});