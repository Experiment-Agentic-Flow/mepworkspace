import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject } from 'rxjs';
import { loadPurchaseOrdersFailure, loadPurchaseOrdersSuccess } from '../+state/purchase-orders.actions';
import { PurchaseOrdersFacade } from '../+state/purchase-orders.facade';

import { PurchaseOrdersResolverService } from './purchase-orders-resolver.service';

describe('PurchaseOrdersResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const purchaseOrdersFacade: PurchaseOrdersFacade = <any>{
      loadPurchaseOrders() {},
      loadedPurchaseOrdersStatus$: new BehaviorSubject(false),
    };
    const storeStub = {
      dispatch() {},
    };
    TestBed.configureTestingModule({
      providers: [
        PurchaseOrdersResolverService,
        { provide: PurchaseOrdersFacade, useFactory: () => purchaseOrdersFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const purchaseOrdersResolverService = TestBed.inject(PurchaseOrdersResolverService);
    expect(purchaseOrdersResolverService).toBeTruthy();
  });

  it('should call loadPurchaseOrders() if purchase orders are not loaded', () => {
    const purchaseOrdersResolverService = TestBed.inject(PurchaseOrdersResolverService);
    const purchaseOrdersFacadeStub = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersFacadeSpy = spyOn(purchaseOrdersFacadeStub, 'loadPurchaseOrders').and.callFake(() => {});

    purchaseOrdersResolverService.resolve(<any>{}, <any>{});

    expect(purchaseOrdersFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide true on load sites successful', () => {
    const purchaseOrdersResolverService = TestBed.inject(PurchaseOrdersResolverService);
    const purchaseOrdersFacadeStub = TestBed.inject(PurchaseOrdersFacade);
    let hasLoaded = false;
    purchaseOrdersResolverService.resolve(<any>{}, <any>{}).subscribe(() => (hasLoaded = true));

    actions$.next(loadPurchaseOrdersSuccess({ payload: [] }));
    (purchaseOrdersFacadeStub.loadedPurchaseOrdersStatus$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load sites failure', () => {
    const purchaseOrdersResolverService = TestBed.inject(PurchaseOrdersResolverService);
    let hasError = false;
    purchaseOrdersResolverService.resolve(<any>{}, <any>{}).subscribe(
      () => {},
      () => (hasError = true)
    );

    actions$.next(loadPurchaseOrdersFailure());

    expect(hasError).toEqual(true);
  });
});
