import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxuiProjectsActions } from '@hcworkspace/sxui/procurement-projects/data-access';

import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { BomsAllResolverService } from './boms-all-resolver.service';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Router } from "@angular/router";
import { BomsService } from './boms.services';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('BomsAllResolverService', () => {
  let actions$: Subject<any>;
  let bomsService: BomsService;
  let featureFlagsApi: FeatureFlagsApi;
  let service: BomsAllResolverService;

  const storeStub = {
    dispatch() {},
  };

  const bomsServiceStub = {
    loadAllBoms: (projectId, pageNumber = 1, pageSize = 100) => {
      return of(projectId, pageNumber, pageSize);
    }
  }

  const featureFlagsApiStub = {
  };

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomsAllResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: FeatureFlagsApi, useFactory: () => MockService(FeatureFlagsApi, featureFlagsApiStub) },
        { provide: BomsService, useFactory: () => bomsServiceStub },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(BomsAllResolverService);
    bomsService = TestBed.inject(BomsService);
    featureFlagsApi = TestBed.inject(FeatureFlagsApi);
  });


  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide true on action loadBomsSuccess', () => {
    featureFlagsApi.featureFlagData$ = of({ SX_MyBomsGrid: true } as FeatureToggleData);
    const loadBomsSpy = spyOn(bomsService, 'loadAllBoms');

    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsSuccess({ boms: undefined }));

    expect(emits[0]).toEqual(true);
    expect(loadBomsSpy).toHaveBeenCalled();
  });

  it('should navigate to projects when feature flag disabled', () => {
    featureFlagsApi.featureFlagData$ = of({ SX_MyBomsGrid: false } as FeatureToggleData);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should provide false on action loadBomsFailure', () => {
    featureFlagsApi.featureFlagData$ = of({ SX_MyBomsGrid: true } as FeatureToggleData);
    const service = TestBed.inject(BomsAllResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsFailure({ errorMessage: '' }));

    expect(emits[0]).toEqual(false);
  });
});
