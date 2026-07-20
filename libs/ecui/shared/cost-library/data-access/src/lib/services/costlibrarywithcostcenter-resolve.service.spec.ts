import { TestBed } from '@angular/core/testing';
import { Subject, BehaviorSubject } from 'rxjs';
import { CostLibraryWithCostCenterResolverService } from './costlibrarywithcostcenter-resolve.service';
import { CostLibrariesFacade } from '../+state/costlibraries/costlibraries.facade';
import { CostLibrariesLoadError, CostLibrariesLoaded } from '../+state/costlibraries/costlibraries.actions';
import { provideMockActions } from '@ngrx/effects/testing';

describe('CostLibraryWithCostCenterResolverService', () => {
  let actions$: Subject<any>;
  let loaded$: BehaviorSubject<boolean>;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new Subject();
    loaded$ = new BehaviorSubject(false);

    const costLibrariesFacadeStub: CostLibrariesFacade = <any>{
      loaded$: loaded$,
      costLibrariesWithCostCenters() {},
    };

    TestBed.configureTestingModule({
      providers: [
        CostLibraryWithCostCenterResolverService,
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const service: CostLibraryWithCostCenterResolverService = TestBed.inject(
        CostLibraryWithCostCenterResolverService
      );
      expect(service).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call costLibrariesWithCostCenters when resolve is called', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      const costLibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      const loadSpy = jest.spyOn(costLibrariesFacadeStub, 'costLibrariesWithCostCenters');

      service.resolve();

      expect(loadSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit loaded value and complete when CostLibrariesLoaded action is dispatched and loaded$ emits true', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      const emittedValues: boolean[] = [];
      let isCompleted = false;

      service.resolve().subscribe({
        next: (value) => emittedValues.push(value as boolean),
        complete: () => {
          isCompleted = true;
        },
      });

      actions$.next(new CostLibrariesLoaded(<any>{}));
      loaded$.next(true);

      expect(emittedValues).toEqual([true]);
      expect(isCompleted).toBe(true);
    });

    it('should propagate error when CostLibrariesLoadError action is dispatched', () => {
      const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
      let caughtError: any;

      service.resolve().subscribe({
        next: () => {},
        error: (err) => {
          caughtError = err;
        },
      });

      const errorAction = new CostLibrariesLoadError(<any>{});
      actions$.next(errorAction);

      expect(caughtError).toBe(errorAction);
    });
  });
});
