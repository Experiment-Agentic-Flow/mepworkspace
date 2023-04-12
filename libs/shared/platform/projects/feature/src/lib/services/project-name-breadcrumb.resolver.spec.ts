import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ProjectNameBreadcrumbResolver } from './project-name-breadcrumb.resolver';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsFacade } from '../../../../data-access/src/lib/+state/projects.facade';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

describe('ProjectNameBreadcrumbResolver', () => {
  let subject: ProjectNameBreadcrumbResolver;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ProjectNameBreadcrumbResolver,
        {
          provide: ProjectsFacade,
          useFactory: () =>
            MockService(ProjectsFacade, <any>{
              selectedProject$: EMPTY,
            }),
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(ProjectNameBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs', () => {
    const project: ProjectResponse = <any>{
      name: 'My project',
      id: 'id',
    };
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(project);

    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'translate')
      .withArgs('projectsText', Object({}), 'projects/en')
      .and.returnValue('Projects');

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/projects',
        name: 'Projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
      },
    ];

    let result;
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toEqual(expectedBreadcrumbsData);
  });
});
