import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { BomService } from '../services/bom.service';
import * as ProjectsDesktopBetaProjectsActions from './projects.actions';
import { ProjectsDesktopBetaUiProjectsEffects } from './projects.effects';
import { ProjectsDesktopBetaUiProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: ProjectsDesktopBetaUiProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = {
      translate: () => {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;
    const ProjectsDesktopBetaUiProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ProjectsDesktopBetaUiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsDesktopBetaUiProjectsFacade, useFactory: () => ProjectsDesktopBetaUiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(ProjectsDesktopBetaUiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(ProjectsDesktopBetaUiProjectsEffects);
    expect(effects).toBeTruthy();
  });
});
