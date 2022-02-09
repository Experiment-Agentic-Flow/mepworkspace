import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject } from 'rxjs';
import { CxuiProjectsEffects } from './projects.effects';
import { CxuiProjectsFacade } from './projects.facade';


describe('ProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: CxuiProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate() { },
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
        CxuiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: CxuiProjectsFacade, useFactory: () => hcuiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(CxuiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(CxuiProjectsEffects);
    expect(effects).toBeTruthy();
  });

});
