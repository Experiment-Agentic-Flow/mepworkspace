import { flush, TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {  Observable, of, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import {  hot } from 'jasmine-marbles';
import * as ProjectsActions from './projects.actions';
import * as TC from 'trimble-connect-sdk';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ConnectProjectsClient, ProjectsConfig } from '@hcworkspace/hcui/projects/data-access';
import { ProjectsEffects } from './projects.effects';
import { ProjectsService } from '../services/projects.service';

describe('ProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: ProjectsEffects;
  let projectsServiceStub: ProjectsService = <any>{
    getAllProjects() {}
  };

  const projectsConfig: ProjectsConfig = <any>{
    connectURI: 'https://projects.service'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule],
      providers: [
        ProjectsEffects,
        { provide: ProjectsService, useFactory: () => projectsServiceStub },
        { provide: ProjectsConfig, useFactory: () => projectsConfig },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(ProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadUserProjects$', () => {
    it('should call getAllProjects() method and dispatch loadUserProjectsSuccess action with projects response when service responds', () => {
      const projectsServiceStub = TestBed.inject(ProjectsService);
      const projectsData = [
        {
          name: "Project 1"
        }
      ];
      const serviceSpy = spyOn(projectsServiceStub, 'getAllProjects').and.returnValue(of(projectsData));

      actions$ = hot('a', {
        a: ProjectsActions.loadUserProjects(),
      });

      const effects = TestBed.inject(ProjectsEffects);

      expect(effects.loadUserProjects$).toBeObservable(
        hot('(a)', {
          a: ProjectsActions.loadUserProjectsSuccess({
            projects: projectsData
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch loadUserProjectsError action when error is thrown from service ', () => {
      actions$ = of(
        ProjectsActions.loadUserProjects()
      );
      const projectsServiceStrub = TestBed.inject(ProjectsService);

      const projectsData = [
        {
          name: "Project 1"
        }
      ];

      const serviceSpy = spyOn(projectsServiceStrub, 'getAllProjects').and.returnValue(throwError('error'));

      effects = TestBed.inject(ProjectsEffects);

      const results = [];

      effects.loadUserProjects$.subscribe(x => results.push(x));
      
      expect(results[0]).toEqual(ProjectsActions.loadUserProjectsFailure({ errorMessage: 'error' }));
    });

  });
});
