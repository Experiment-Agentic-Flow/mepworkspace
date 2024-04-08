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

describe('MainPageBreadcrumbResolver', () => {
  let subject: MainPageBreadcrumbResolver;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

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

  [
    { isEstimatesLandingPageEnabled: true },
    { isEstimatesLandingPageEnabled: false },
  ].forEach((testCase) => {
    it('should load the list of breadcrumbs for selected estimate', () => {
      const project: ProjectResponse = {
        name: 'My project',
        id: 'id',
      } as ProjectResponse;

      const allUserProjects: ProjectResponse[] = [project];
      const stateService = TestBed.inject(BreadcrumbsStateService);
      stateService.selectedProject$ = of(project);
      stateService.allUserProjects$ = of(allUserProjects);
      stateService.isEstimatesLandingPageEnabled$ = of(testCase.isEstimatesLandingPageEnabled);


      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'noProjectText', 'allEstimatesText','notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'Estimates Without A Project', 'All Estimates', 'Not Invited to Project']);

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
  });

  [
    { project: null },
    { project: undefined },
    { project: {} },
    { project: { name: '', id: null } },
    { project: { name: '', id: undefined } },
  ].forEach((testCase) => {
    it('should load the list of project breadcrumbs if the estimates are without project and isEstimatesLandingPageEnabled is false', () => {
      const stateService = TestBed.inject(BreadcrumbsStateService);
      stateService.selectedProject$ = of(testCase as unknown as ProjectResponse);

      const allUserProjects: ProjectResponse[] = [{} as ProjectResponse];
      stateService.allUserProjects$ = of(allUserProjects);

      stateService.isEstimatesLandingPageEnabled$ = of(false);

      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'noProjectText', 'allEstimatesText','notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'Estimates Without A Project', 'All Estimates', 'Not Invited to Project']);

      const expectedBreadcrumbsData: BreadcrumbData[] = [
        {
          path: '/projects',
          name: 'Projects',
        },
        {
          path: `noproject/estimates`,
          name: 'Estimates Without A Project',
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

  [
    { project: null },
    { project: undefined },
    { project: {} },
    { project: { name: '', id: null } },
    { project: { name: '', id: undefined } },
  ].forEach((testCase) => {
    it('should load the list of allEstimates breadcrumbs if the estimates are without project and isEstimatesLandingPageEnabled is true', () => {
      const stateService = TestBed.inject(BreadcrumbsStateService);
      stateService.selectedProject$ = of(testCase as unknown as ProjectResponse);

      const allUserProjects: ProjectResponse[] = [{} as ProjectResponse];
      stateService.allUserProjects$ = of(allUserProjects);

      stateService.isEstimatesLandingPageEnabled$ = of(true);

      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'noProjectText', 'allEstimatesText', 'notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'Estimates Without A Project', 'All Estimates', 'Not Invited to Project']);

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


  [
    { isEstimatesLandingPageEnabled: true },
    { isEstimatesLandingPageEnabled: false },
  ].forEach((testCase) => {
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
      const stateService = TestBed.inject(BreadcrumbsStateService);
      stateService.selectedProject$ = of(selectedProject);
      stateService.allUserProjects$ = of(allUserProjects);
      stateService.isEstimatesLandingPageEnabled$ = of(testCase.isEstimatesLandingPageEnabled);

      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'noProjectText', 'allEstimatesText','notInvitedToProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'Estimates Without A Project', 'All Estimates', 'Not Invited to Project']);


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
});
