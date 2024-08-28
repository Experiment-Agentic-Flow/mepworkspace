import { TestBed } from '@angular/core/testing';
import { ProfilesService, ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import * as HcuiProjectsActions from './projects.actions';
import { HcuiProjectsEffects } from './projects.effects';
import { HcuiProjectsFacade } from './projects.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('HcuiProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: HcuiProjectsEffects;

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
    const hcuiProjectsFacadeStub = <any>{
      connectLicenseId$: of('LIC_123456'),
    };
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        HcuiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: ProfilesService, useFactory: () => MockService(ProfilesService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HcuiProjectsFacade, useFactory: () => hcuiProjectsFacadeStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(HcuiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(HcuiProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createProjectFromEstimateCreation$', () => {
    it('should call createProject() method and dispatch createProjectFromEstimateCreationSuccess action with the created project when service responds', () => {
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));

      actions$ = hot('-a', { a: HcuiProjectsActions.createProjectFromEstimateCreation(projectCreated.name) });

      expect(effects.createProjectFromEstimateCreation$).toBeObservable(
        hot('-a', { a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess(<any>projectCreated) })
      );
      expect(service.createProject).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createProjectError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(throwError('error'));

      actions$ = hot('-a', { a: HcuiProjectsActions.createProjectFromEstimateCreation(projectCreated.name) });

      expect(effects.createProjectFromEstimateCreation$).toBeObservable(
        hot('-a', { a: ProjectsActions.createProjectError() })
      );
      expect(service.createProject).toHaveBeenCalledTimes(1);
    });
  });
});
