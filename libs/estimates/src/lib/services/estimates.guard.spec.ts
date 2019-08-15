import { TestBed, inject } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/persist';
import { EstimatesGuard } from './estimates.guard';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('Estimates Guard', () => {
    let subject: EstimatesGuard;
    let actions$: Observable<any> = <any>{};

    beforeEach(() => {

        const estimatesFacadeStub = <any>{
            get selectedEstimates$() { return of([]); },
        };

        TestBed.configureTestingModule({

            providers: [
                EstimatesGuard,
                { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
                provideMockActions(() => actions$)
            ]
        });

        subject = TestBed.get(EstimatesGuard);
    });
    it('should ...', inject([EstimatesGuard], (guard: EstimatesGuard) => {
        expect(guard).toBeTruthy();
    }));

    it('should activate, when estimate is loaded', async () => {
        const estimatesFacade = TestBed.get(EstimatesFacade);

        spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(of({}));

        const emits = [];
        subject.canActivate().subscribe(result =>  emits.push(result));

        expect(emits).toEqual([true]);
    })

    it('should not activate, when no estimate loaded', async () => {
        const estimatesFacade = TestBed.get(EstimatesFacade);

        spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(of());

        const emits = [];
        subject.canActivate().subscribe(result => {
            emits.push(result);
            expect(emits).toEqual([false]);
        });
    })

});