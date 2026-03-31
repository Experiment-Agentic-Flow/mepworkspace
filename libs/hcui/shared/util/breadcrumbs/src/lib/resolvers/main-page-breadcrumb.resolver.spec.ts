import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { featureScopeName } from '../transloco.scope';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Action } from '@ngrx/store';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('MainPageBreadcrumbResolver', () => {
  let subject: MainPageBreadcrumbResolver;
  let actions$: Subject<Action>;
  let projectsApiMock: Partial<ProjectsApi>;

  beforeEach(() => {
    actions$ = new Subject();
    projectsApiMock = <ProjectsApi>{
      get selectedProject$() {
        return of({});
      },
      get allUserProjects$() {
        return of({});
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        MainPageBreadcrumbResolver,
        {
          provide: ProjectsApi,
          useFactory: () => projectsApiMock,
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(MainPageBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs for selected estimate', () => {
    const project: Project = {
      name: 'My project',
      id: 'id',
    } as Project;

    const allUserProjects: Project[] = [project];

    jest.spyOn(projectsApiMock, 'selectedProject$', 'get').mockReturnValue(of(project));
    jest.spyOn(projectsApiMock, 'allUserProjects$', 'get').mockReturnValue(of(allUserProjects));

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

    const route: ActivatedRouteSnapshot = {
      params: {
        projectId: 'id',
      },
    } as unknown as ActivatedRouteSnapshot;

    let result: BreadcrumbData[];
    subject.resolve(route).subscribe((r) => {
      result = r;
      expect(result).toEqual(expectedBreadcrumbsData);
    });
  });

  [null, undefined, {}, { name: '', id: null }, { name: '', id: undefined }].forEach((testCase) => {
    it('should load the list of allEstimates breadcrumbs if the estimates are without project', () => {
      const allUserProjects: Project[] = [{} as Project];

      jest.spyOn(projectsApiMock, 'selectedProject$', 'get').mockReturnValue(of(testCase as Project));
      jest.spyOn(projectsApiMock, 'allUserProjects$', 'get').mockReturnValue(of(allUserProjects));

      const expectedBreadcrumbsData: BreadcrumbData[] = [
        {
          path: '/all-estimates',
          name: 'All Estimates',
        },
      ];

      const route: ActivatedRouteSnapshot = {
        params: {
          projectId: null,
        },
      } as unknown as ActivatedRouteSnapshot;
      let result: BreadcrumbData[];
      subject.resolve(route).subscribe((r) => {
        result = r;
        expect(result).toEqual(expectedBreadcrumbsData);
      });
    });
  });

  it('should load the list of breadcrumbs and set Not Invited to Project as projectName when the selectedProjectId is not in allUserProjects ', () => {
    const project: Project = {
      name: 'My project',
      id: 'id',
    } as Project;

    const selectedProject: Project = {
      name: 'My selected project',
      id: 'newId',
    } as Project;

    const allUserProjects: Project[] = [project];

    jest.spyOn(projectsApiMock, 'selectedProject$', 'get').mockReturnValue(of(selectedProject));
    jest.spyOn(projectsApiMock, 'allUserProjects$', 'get').mockReturnValue(of(allUserProjects));

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/projects',
        name: 'Projects',
      },
      {
        name: 'Not Invited to Project',
        path: `${selectedProject.id}/estimates`,
      },
    ];

    const route: ActivatedRouteSnapshot = {
      params: {
        projectId: 'newId',
      },
    } as unknown as ActivatedRouteSnapshot;

    let result: BreadcrumbData[];
    subject.resolve(route).subscribe((r) => {
      result = r;
      expect(result).toEqual(expectedBreadcrumbsData);
    });
  });
});
