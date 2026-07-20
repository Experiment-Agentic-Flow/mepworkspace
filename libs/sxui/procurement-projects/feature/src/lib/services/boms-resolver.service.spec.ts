import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { BomsResolverService } from './boms-resolver.service';
import { BomsService } from './boms.services';

describe('BomsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = {
    selectedProjectId$: EMPTY,
  };

  const bomsServiceStub = {
    loadAllBoms: (projectId, pageNumber = 1, pageSize = 100) => {
      return of(projectId, pageNumber, pageSize);
    },
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomsResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: SxuiProjectsFacade, useFactory: () => MockService(SxuiProjectsFacade, projectsFacadeStub) },
        { provide: BomsService, useFactory: () => bomsServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: BomsResolverService = TestBed.inject(BomsResolverService);
    expect(service).toBeTruthy();
  });

  it('should provide true on action loadBomsSuccess', () => {
    const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    sxuiProjectsFacade.selectedProjectId$ = of('id');

    const bomsServuce = TestBed.inject(BomsService);
    const loadBomsSpy = spyOn(bomsServuce, 'loadAllBoms');

    const service = TestBed.inject(BomsResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsSuccess({ boms: undefined }));

    expect(emits[0]).toEqual(true);
    expect(loadBomsSpy).toHaveBeenCalledWith('id');
  });

  it('should provide false on action loadBomsFailure', () => {
    const service = TestBed.inject(BomsResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(SxuiProjectsActions.loadBomsFailure({ errorMessage: '' }));

    expect(emits[0]).toEqual(false);
  });
});
