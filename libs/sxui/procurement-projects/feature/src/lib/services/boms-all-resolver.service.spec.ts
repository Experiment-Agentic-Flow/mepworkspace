import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { BomsAllResolverService } from './boms-all-resolver.service';
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Router } from "@angular/router";

describe('BomsAllResolverService', () => {
  let actions$: Subject<any>;
  let sxuiProjectsFacade: SxuiProjectsFacade;
  let licenseFacade: LicenseFacade;
  let service: BomsAllResolverService;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = {
    selectedProjectId$: EMPTY,
    loadBoms() {},
  };

  const licenseFacadeStub = {
  };

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomsAllResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: SxuiProjectsFacade, useFactory: () => MockService(SxuiProjectsFacade, projectsFacadeStub) },
        { provide: LicenseFacade, useFactory: () => MockService(LicenseFacade, licenseFacadeStub) },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(BomsAllResolverService);
    sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    licenseFacade = TestBed.inject(LicenseFacade);
  });


  it('should be created', () => {
    const service: BomsAllResolverService = TestBed.inject(BomsAllResolverService);
    expect(service).toBeTruthy();
  });

  it('should provide true on action loadBomsSuccess', () => {
    licenseFacade.featureFlagData$ = of({ SX_MyBomsGrid: true } as FeatureToggleData);
    const loadBomsSpy = spyOn(sxuiProjectsFacade, 'loadBoms');

    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsSuccess({ response: undefined }));

    expect(emits[0]).toEqual(true);
    expect(loadBomsSpy).toHaveBeenCalled();
  });

  it('should navigate to projects when feature flag disabled', () => {
    licenseFacade.featureFlagData$ = of({ SX_MyBomsGrid: false } as FeatureToggleData);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should provide false on action loadBomsFailure', () => {
    licenseFacade.featureFlagData$ = of({ SX_MyBomsGrid: true } as FeatureToggleData);
    const service = TestBed.inject(BomsAllResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsFailure({ errorMessage: '' }));

    expect(emits[0]).toEqual(false);
  });
});
