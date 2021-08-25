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

describe('ProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: ProjectsEffects;
  let projectsClientStub: ConnectProjectsClient = <any>{
    listAllProjects() {}
  };

  const projectsConfig: ProjectsConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule],
      providers: [
        ProjectsEffects,
        { provide: ConnectProjectsClient, useFactory: () => projectsClientStub },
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
    it('should call listAllProjects() method and dispatch loadUserProjectsSuccess action with projects response when service result is Ok', () => {
      const projectsClientStub = TestBed.inject(ConnectProjectsClient);
      const projectsData = [
        {
          name: "Project 1"
        }
      ];
      const serviceResponse: TC.ServiceResponse<TC.Project[]> = <any>{
        data: projectsData,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(projectsClientStub, 'listAllProjects').and.returnValue(of(serviceResponse));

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

    it('should dispatch loadUserProjectsError action when response.ok is false ', () => {
      actions$ = of(
        ProjectsActions.loadUserProjects()
      );
      const projectsClientStub = TestBed.inject(ConnectProjectsClient);

      const projectsData = [
        {
          name: "Project 1"
        }
      ];
      const serviceResponse: TC.ServiceResponse<TC.Project[]> = <any>{
        data: projectsData,
        response: <any>{ ok: false, status: 404, statusText: 'Not found' },
      };

      const serviceSpy = spyOn(projectsClientStub, 'listAllProjects').and.returnValue(of(serviceResponse));

      effects = TestBed.inject(ProjectsEffects);

      const results = [];

      effects.loadUserProjects$.subscribe(x => results.push(x));
      
      expect(results[0]).toEqual(ProjectsActions.loadUserProjectsFailure({ errorMessage: 'Not found' }));
      
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch loadUserProjectsError action when error is thrown from service ', () => {
      actions$ = of(
        ProjectsActions.loadUserProjects()
      );
      const projectsClientStub = TestBed.inject(ConnectProjectsClient);

      const projectsData = [
        {
          name: "Project 1"
        }
      ];
      const serviceResponse: TC.ServiceResponse<TC.Project[]> = <any>{
        data: projectsData,
        response: <any>{ ok: false, status: 404, statusText: 'Not found' },
      };

      const serviceSpy = spyOn(projectsClientStub, 'listAllProjects').and.returnValue(throwError('error'));

      effects = TestBed.inject(ProjectsEffects);

      const results = [];

      effects.loadUserProjects$.subscribe(x => results.push(x));
      
      expect(results[0]).toEqual(ProjectsActions.loadUserProjectsFailure({ errorMessage: 'error' }));
    });

  });
});
