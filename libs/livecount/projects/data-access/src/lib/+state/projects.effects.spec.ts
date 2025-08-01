import { TestBed } from '@angular/core/testing';
import { ProfilesService, ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { hot } from 'jest-marbles';
import * as LivecountProjectsActions from './projects.actions';
import { LivecountProjectsEffects } from './projects.effects';
import { LivecountProjectsFacade } from './projects.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('LivecountProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: LivecountProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };
    const livecountProjectsFacade = MockService(LivecountProjectsFacade, {
      connectLicenseId$: of('LIC_123456'),
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LivecountProjectsEffects,
        { provide: LivecountProjectsFacade, useValue: livecountProjectsFacade },
        { provide: ProfilesService, useValue: MockService(ProfilesService) },
        { provide: ProjectsService, useValue: MockService(ProjectsService) },
        { provide: ToastService, useValue: MockService(ToastService) },
        { provide: TranslocoService, useValue: translocoServiceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(LivecountProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(LivecountProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createProjectFromJobCreation$', () => {
    it('should call createProject() method and dispatch createProjectFromJobCreationSuccess action with the created project when service responds', () => {
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn(() => of(projectCreated));

      actions$ = hot('-a', { a: LivecountProjectsActions.createProjectFromJobCreation(projectCreated.name) });

      expect(effects.createProjectFromJobCreation$).toSatisfyOnFlush(() => {
        expect(effects.createProjectFromJobCreation$).toBeObservable(
          hot('-a', { a: LivecountProjectsActions.createProjectFromJobCreationSuccess(<any>projectCreated) })
        );
        expect(service.createProject).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch createProjectError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn(() => throwError('error'));

      actions$ = hot('-a', { a: LivecountProjectsActions.createProjectFromJobCreation(projectCreated.name) });

      expect(effects.createProjectFromJobCreation$).toSatisfyOnFlush(() => {
        expect(effects.createProjectFromJobCreation$).toBeObservable(
          hot('-a', { a: ProjectsActions.createProjectError() })
        );
        expect(service.createProject).toHaveBeenCalledTimes(1);
      });
    });
  });
});
