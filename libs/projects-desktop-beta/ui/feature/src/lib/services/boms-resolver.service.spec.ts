import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { projects-desktop-betaProjectsActions, projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';

import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import {
  StateService as ProjecFeatureStateServiceInterface,
  StateService,
} from '../application-services/state.service';
import { BomsResolverService } from './boms-resolver.service';
import { ProjectsResolverService } from './projects-resolver.service';

describe('BomsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = {
    selectedProjectId$: EMPTY,
    loadBoms() {},
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomsResolverService,

        { provide: Store, useFactory: () => storeStub },
        { provide: projects-desktop-betaProjectsFacade, useFactory: () => MockService(projects-desktop-betaProjectsFacade, projectsFacadeStub) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: BomsResolverService = TestBed.inject(BomsResolverService);
    expect(service).toBeTruthy();
  });

  it('should provide true on action loadBomsSuccess', () => {
    const projects-desktop-betaProjectsFacade = TestBed.inject(projects-desktop-betaProjectsFacade);
    projects-desktop-betaProjectsFacade.selectedProjectId$ = of('id');
    const loadBomsSpy = spyOn(projects-desktop-betaProjectsFacade, 'loadBoms');
    const service = TestBed.inject(BomsResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(projects-desktop-betaProjectsActions.loadBomsSuccess({ boms: [] }));

    expect(emits[0]).toEqual(true);
    expect(loadBomsSpy).toHaveBeenCalledWith('id');
  });

  it('should provide false on action loadBomsFailure', () => {
    const service = TestBed.inject(BomsResolverService);
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(projects-desktop-betaProjectsActions.loadBomsFailure({ errorMessage: '' }));

    expect(emits[0]).toEqual(false);
  });
});
