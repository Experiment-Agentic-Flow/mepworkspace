import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { BomService } from '../services/bom.service';
import * as SharedProjectsDesktopUiProjectsActions from './projects.actions';
import { SharedProjectsDesktopUiProjectsEffects } from './projects.effects';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SharedProjectsDesktopUiProjectsEffects;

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
    const SharedProjectsDesktopUiProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedProjectsDesktopUiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => SharedProjectsDesktopUiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SharedProjectsDesktopUiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SharedProjectsDesktopUiProjectsEffects);
    expect(effects).toBeTruthy();
  });
});
