import { TestBed } from '@angular/core/testing';
import { Subject, BehaviorSubject } from 'rxjs';
import { CostLibraryWithCostCenterResolverService } from './costlibrarywithcostcenter-resolve.service';
import { CostLibrariesFacade, CostLibrariesLoaded, CostLibrariesLoadError } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { provideMockActions } from '@ngrx/effects/testing';

describe('CostLibraryWithCostCenterResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const costLibrariesFacadeStub: CostLibrariesFacade = <any>{
      loaded$: new BehaviorSubject(false),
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

  it('should be created', () => {
    const service: CostLibraryWithCostCenterResolverService = TestBed.inject(CostLibraryWithCostCenterResolverService);
    expect(service).toBeTruthy();
  });

  it('should call costLibrariesWithCostCenters()', () => {
    const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
    const costLibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
    const loadSpy = spyOn(costLibrariesFacadeStub, 'costLibrariesWithCostCenters');

    service.resolve();

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action CostLibrariesLoaded', () => {
    const service = TestBed.inject(CostLibraryWithCostCenterResolverService);
    // tslint:disable-next-line: deprecation
    const costLibrariesFacadeStub = TestBed.get(CostLibrariesFacade);
    let hasLoaded = false;
    service.resolve().subscribe(() => {
      hasLoaded = true;
    });

    actions$.next(new CostLibrariesLoaded(<any>{}));
    costLibrariesFacadeStub.loaded$.next(true);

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
