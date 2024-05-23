import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { featureScopeName } from '../transloco.scope';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Action } from '@ngrx/store';

describe('MainPageBreadcrumbResolver', () => {
  let subject: MainPageBreadcrumbResolver;
  let actions$: Subject<Action>;
  let stateServiceStub: Partial<BreadcrumbsStateService>;

  beforeEach(() => {
    actions$ = new Subject();
    stateServiceStub = <BreadcrumbsStateService>{
      get selectedProject$() { return of({}); },
      get allUserProjects$() { return of({}); },
    }

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        MainPageBreadcrumbResolver,
        {
          provide: BreadcrumbsStateService,
          useFactory: () => stateServiceStub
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
    const project: ProjectResponse = {
      name: 'My project',
      id: 'id',
    } as ProjectResponse;

    const allUserProjects: ProjectResponse[] = [project];
    
    spyOnProperty(stateServiceStub, 'selectedProject$').and.returnValue(of(project));
    spyOnProperty(stateServiceStub, 'allUserProjects$').and.returnValue(of(allUserProjects));

    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'translate')
      .withArgs(['projectsText', 'allEstimatesText', 'notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
      .and.returnValue(['Projects', 'All Estimates', 'Not Invited to Project']);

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

  [
    null ,
    undefined,
    {},
    { name: '', id: null },
    { name: '', id: undefined },
  ].forEach((testCase) => {
    it('should load the list of allEstimates breadcrumbs if the estimates are without project', () => {
      const allUserProjects: ProjectResponse[] = [{} as ProjectResponse];
      
      spyOnProperty(stateServiceStub, 'selectedProject$').and.returnValue(of(testCase as ProjectResponse));
      spyOnProperty(stateServiceStub, 'allUserProjects$').and.returnValue(of(allUserProjects));

      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'allEstimatesText', 'notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'All Estimates', 'Not Invited to Project']);

      const expectedBreadcrumbsData: BreadcrumbData[] = [
        {
          path: '/all-estimates',
          name: 'All Estimates',
        }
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
    const project: ProjectResponse = {
      name: 'My project',
      id: 'id',
    } as ProjectResponse;


    const selectedProject: ProjectResponse = {
      name: 'My selected project',
      id: 'newId',
    } as ProjectResponse;

    const allUserProjects: ProjectResponse[] = [project];
    
    spyOnProperty(stateServiceStub, 'selectedProject$').and.returnValue(of(selectedProject));
    spyOnProperty(stateServiceStub, 'allUserProjects$').and.returnValue(of(allUserProjects));

    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'translate')
      .withArgs(['projectsText', 'allEstimatesText', 'notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
      .and.returnValue(['Projects', 'All Estimates', 'Not Invited to Project']);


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
