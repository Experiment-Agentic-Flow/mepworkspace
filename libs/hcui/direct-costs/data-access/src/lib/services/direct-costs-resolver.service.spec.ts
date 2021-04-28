import { DirectCostsResolverService } from './direct-costs-resolver.service';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { DirectCostsFacade } from '../+state/direct-costs.facade';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as DirectCostsActions from './../+state/direct-costs.actions';

describe('DirectCostsResolverService', () => {
  let service: DirectCostsResolverService;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const storeStub = {
      dispatch() {},
    };
    const directCostsFacade: DirectCostsFacade = <any>{
      loadDirectCosts() {},
      directCostsLoadedStatus$: new BehaviorSubject(false),
    };

    TestBed.configureTestingModule({
      providers: [
        DirectCostsResolverService,
        { provide: DirectCostsFacade, useFactory: () => directCostsFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(DirectCostsResolverService);
  });

  it('should be created', () => {
    const directCostsResolverService = TestBed.inject(DirectCostsResolverService);
    expect(directCostsResolverService).toBeTruthy();
  });

  it('should call loadDirectCosts() if direct costs  are not loaded', () => {
    const directCostsResolverService = TestBed.inject(DirectCostsResolverService);
    const directCostsFacadeStub = TestBed.inject(DirectCostsFacade);
    const directCostsFacadeSpy = spyOn(directCostsFacadeStub, 'loadDirectCosts').and.callFake(() => {});

    directCostsResolverService.resolve(<any>{}, <any>{});

    expect(directCostsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide true on load direct costs successful', () => {
    const directCostsResolverService = TestBed.inject(DirectCostsResolverService);
    const directCostsFacadeStub = TestBed.inject(DirectCostsFacade);
    let hasLoaded = false;
    directCostsResolverService.resolve(<any>{}, <any>{}).subscribe(() => (hasLoaded = true));

    actions$.next(DirectCostsActions.loadDirectCostsSuccess({ payload: [] }));
    (directCostsFacadeStub.directCostsLoadedStatus$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load direct costs failure', () => {
    const directCostsResolverService = TestBed.inject(DirectCostsResolverService);
    let hasError = false;
    directCostsResolverService.resolve(<any>{}, <any>{}).subscribe(
      () => {},
      () => (hasError = true)
    );

    actions$.next(DirectCostsActions.loadDirectCostsFailure());

    expect(hasError).toEqual(true);
  });
});
