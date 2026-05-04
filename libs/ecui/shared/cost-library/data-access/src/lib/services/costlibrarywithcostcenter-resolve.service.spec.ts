import { TestBed } from '@angular/core/testing';
import { Subject, BehaviorSubject } from 'rxjs';
import { CostLibraryWithCostCenterResolverService } from './costlibrarywithcostcenter-resolve.service';
import { CostLibrariesFacade } from '../+state/costlibraries/costlibraries.facade';
import { CostLibrariesLoadError, CostLibrariesLoaded } from '../+state/costlibraries/costlibraries.actions';
import { provideMockActions } from '@ngrx/effects/testing';

describe('CostLibraryWithCostCenterResolverService', () => {
  let actions$: Subject<any>;
  const loaded$ = new BehaviorSubject(false);

  beforeEach(() => {
    actions$ = new Subject();
    const costLibrariesFacadeStub: CostLibrariesFacade = <any>{
      loaded$: loaded$,
      costLibrariesWithCostCenters() {}
    };

    TestBed.configureTestingModule({
      providers: [
        CostLibraryWithCostCenterResolverService,
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: CostLibraryWithCostCenterResolverService = TestBed.inject(CostLibraryWithCostCenterResolverService);
      expect(service).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call costLibrariesWithCostCenters()', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      const costLibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      const loadSpy = jest.spyOn(costLibrariesFacadeStub, 'costLibrariesWithCostCenters');

      service.resolve();

      expect(loadSpy).toHaveBeenCalled();
    });

    it('should provide true on action CostLibrariesLoaded', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      let hasLoaded = false;
      service.resolve().subscribe(() => {
        hasLoaded = true;
      });

      actions$.next(new CostLibrariesLoaded(<any>{}));
      loaded$.next(true);

      expect(hasLoaded).toEqual(true);
    });

    it('should provide error on action CostLibrariesLoadError', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      let hasError = false;
      service.resolve().subscribe(
        () => {},
        () => {
          hasError = true;
        }
      );

      actions$.next(new CostLibrariesLoadError(<any>{}));

      expect(hasError).toEqual(true);
    });
  });
});
