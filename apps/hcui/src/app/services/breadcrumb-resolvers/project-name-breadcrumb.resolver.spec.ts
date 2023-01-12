import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ProjectNameBreadcrumbResolver  } from './project-name-breadcrumb.resolver';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';

describe('ProjectNameBreadcrumbResolver', () => {
  let subject: ProjectNameBreadcrumbResolver ;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        ProjectNameBreadcrumbResolver ,
        {
          provide: ProjectsFacade,
          useFactory: () =>
            MockService(ProjectsFacade, <any>{
              selectedProject$: EMPTY,
            }),
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(ProjectNameBreadcrumbResolver );
  });

  it('should load the list of breadcrumbs', () => {
    const project: ProjectResponse = <any>{
      name: 'My project',
      id: 'id',
    };
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(project);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: ':projectId/estimates',
      },
    };

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/projects',
        routeTranslationKey: 'projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
      },
    ];

    let emit;
    subject.resolve(route).subscribe((result) => (emit = result));
    expect(emit).toEqual(expectedBreadcrumbsData);
  });
});
