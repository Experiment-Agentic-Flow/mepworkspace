import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { LabEqDbsFacade, TradesLoadError } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { DatabaseTablesResolver } from './database-tables.resolver';
import { hot } from 'jasmine-marbles';

describe('DatabaseTablesResolver', () => {
  let service: DatabaseTablesResolver;
  let actions$: Observable<any> = <any>{};
  let facadeStub: jest.Mocked<Partial<LabEqDbsFacade>>;
  let routerStub: { navigate: jest.Mock; getCurrentNavigation: jest.Mock };

  beforeEach(() => {
    jest.resetAllMocks();

    facadeStub = {
      loadAllTrades: jest.fn(),
      loadAllCrews: jest.fn(),
      loadBlendedRateTable: jest.fn(),
      loadAllRateTables: jest.fn(),
      loadAllLabEqDbs: jest.fn(),
      setSelectedDbId: jest.fn(),
      tradesLoaded$: of(true),
      crewsLoaded$: of(true),
      blendedRateTablesLoaded$: of(true),
      rateTablesLoaded$: of(true),
      tradesError$: of(null) as any,
      crewsError$: of(null) as any,
      blendedRateTableError$: of(null) as any,
      rateTableError$: of(null) as any,
      selectedDbId$: of('some-id'),
    };
    routerStub = { navigate: jest.fn(), getCurrentNavigation: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        DatabaseTablesResolver,
        { provide: LabEqDbsFacade, useFactory: () => facadeStub },
        { provide: Router, useFactory: () => routerStub },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(DatabaseTablesResolver);
  });

  describe('resolve', () => {
    // redesign for bookmarked pages
    xit('should load all trades', fakeAsync(() => {
      const facade = TestBed.inject(LabEqDbsFacade);
      const loadAllTradesSpy = jest.spyOn(facade, 'loadAllTrades');
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'getCurrentNavigation').mockReturnValue(<any>{});
      const route: ActivatedRouteSnapshot = <any>{};
      flush();
      service.resolve(route, <any>{});
      expect(loadAllTradesSpy).toHaveBeenCalled();
    }));

    // redesign for bookmarked pages
    xit('should reroute to databases all trades', fakeAsync(() => {
      const facade = TestBed.inject(LabEqDbsFacade);
      facade.selectedDbId$ = of(null);
      const loadAllTradesSpy = jest.spyOn(facade, 'loadAllTrades');
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'getCurrentNavigation').mockReturnValue(<any>{});
      const route: ActivatedRouteSnapshot = <any>{};
      flush();
      service.resolve(route, <any>{});
      expect(loadAllTradesSpy).not.toHaveBeenCalled();
    }));

    it('should not redirect and should dispatch all load actions when a TradesLoadError action is dispatched', () => {
      const loadError = TradesLoadError({ error: Error('error') });
      actions$ = hot('a', { a: loadError });

      facadeStub.tradesError$ = hot('a', { a: 'error' }) as any;

      const route: ActivatedRouteSnapshot = <any>{};
      const result$ = service.resolve(route, <any>{});

      expect(routerStub.navigate).not.toHaveBeenCalled();
      expect(facadeStub.loadAllTrades).toHaveBeenCalledWith('some-id');
      expect(facadeStub.loadAllCrews).toHaveBeenCalledWith('some-id');
      expect(facadeStub.loadBlendedRateTable).toHaveBeenCalledWith('some-id');
      expect(facadeStub.loadAllRateTables).toHaveBeenCalledWith('some-id');
      expect(facadeStub.loadAllLabEqDbs).toHaveBeenCalled();
      expect(result$).toBeTruthy();
    });

    it('should navigate to bookmarked page and not load data when databaseId differs from selectedDbId', () => {
      facadeStub.selectedDbId$ = of('current-id');
      const route: ActivatedRouteSnapshot = <any>{ params: { databaseId: 'bookmarked-id' } };

      service.resolve(route, <any>{});

      expect(facadeStub.setSelectedDbId).toHaveBeenCalledWith('bookmarked-id');
      expect(routerStub.navigate).toHaveBeenCalledWith(['labor/tables/bookmarked-id']);
      expect(facadeStub.loadAllTrades).not.toHaveBeenCalled();
      expect(facadeStub.loadAllCrews).not.toHaveBeenCalled();
    });

    it('should load all data when databaseId in route matches selectedDbId', () => {
      facadeStub.selectedDbId$ = of('db-123');
      const route: ActivatedRouteSnapshot = <any>{ params: { databaseId: 'db-123' } };

      service.resolve(route, <any>{});

      expect(facadeStub.loadAllTrades).toHaveBeenCalledWith('db-123');
      expect(facadeStub.loadAllCrews).toHaveBeenCalledWith('db-123');
      expect(facadeStub.loadBlendedRateTable).toHaveBeenCalledWith('db-123');
      expect(facadeStub.loadAllRateTables).toHaveBeenCalledWith('db-123');
      expect(facadeStub.loadAllLabEqDbs).toHaveBeenCalled();
      expect(routerStub.navigate).not.toHaveBeenCalled();
    });
  });

  describe('general', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });
});
