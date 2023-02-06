import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';
import { DatabaseTablesResolver } from './database-tables.resolver';
import { hot } from 'jasmine-marbles';

describe('DatabaseTablesResolverService', () => {
  let service: DatabaseTablesResolver;
  let actions$: Observable<any> = <any>{};
  beforeEach(() => {
    const labEqDbsFacadeStub: LabEqDbsFacade = <any>{
      loadAllTrades() { },
      loadAllCrews() { },
      loadBlendedRateTable() { },
      loadAllRateTables() {},
      tradesLoaded$: of(true),
      crewsLoaded$: of(true),
      blendedRateTablesLoaded$: of(true),
      rateTablesLoaded$: of(true),
      get tradesError$() {
        return;
      },
      get crewsError$() {
        return;
      },
      get blendedRateTableError$() {
        return;
      },
      get rateTableError$() {
        return;
      },
      selectedDbId$: of('some-id'),
    };
    const routerStub: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

    TestBed.configureTestingModule({
      providers: [
        DatabaseTablesResolver,
        { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(DatabaseTablesResolver);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // redesign for bookmarked pages
  xit('should load all trades', fakeAsync(() => {
    const facade = TestBed.inject(LabEqDbsFacade);
    const loadAllTradesSpy = spyOn(facade, 'loadAllTrades');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    service.resolve(route, <any>{});
    expect(loadAllTradesSpy).toHaveBeenCalled();
  }));

  // redesign for bookmarked pages
  xit('should reroute to databases all trades', fakeAsync(() => {
    const facade = TestBed.inject(LabEqDbsFacade);
    facade.selectedDbId$ = of(null);
    const loadAllTradesSpy = spyOn(facade, 'loadAllTrades');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    service.resolve(route, <any>{});
    expect(loadAllTradesSpy).not.toHaveBeenCalled();
  }));
  it('should NOT perform any redirects when there is an error loading databaes ', () => {
    const loadError = LabEqActions.TradesLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(LabEqDbsFacade);
    spyOn(facadeStub, 'loadAllTrades');
    const spy = spyOnProperty(facadeStub, 'tradesError$').and.returnValue(hot('a', { a: 'error' }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, loadError);
    service.resolve(route, <any>{});
    expect(spy).toHaveBeenCalled();
  });
});
