import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { SplitPrimaryDrawingApiService } from './split-primary-drawing-api.service';
import * as SplitPrimaryDrawingBroadcastActions from '../+state/split-primary-drawing-broadcast.actions';

describe('SplitPrimaryDrawingApiService', () => {
    let store: MockStore;
    let splitPrimaryDrawingApiService: SplitPrimaryDrawingApiService;
    let actions$: ReplaySubject<any>;

    beforeEach(() => {
        actions$ = new ReplaySubject(1);
        TestBed.configureTestingModule({
            providers: [SplitPrimaryDrawingApiService, provideMockStore(), provideMockActions(() => actions$)],
        });
        store = TestBed.inject(MockStore);
        splitPrimaryDrawingApiService = TestBed.inject(SplitPrimaryDrawingApiService);
    });

    afterEach(() => {
        TestBed.inject(MockStore).resetSelectors();
    });

    describe('toggleTakeoffOnDrawingCompare$', () => {
        [true, false].forEach((toggleTakeoff) => {
            it('should subscribe to broadcastToggleTakeoffOnDrawingCompare', () => {
                const emits = [];
                
                splitPrimaryDrawingApiService.toggleTakeoffOnDrawingCompare$.subscribe((result) => emits.push(result));

                actions$.next(SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff }));

                expect(emits[0].payload.toggleTakeoff).toEqual(toggleTakeoff);
            });
        });
    });
});
