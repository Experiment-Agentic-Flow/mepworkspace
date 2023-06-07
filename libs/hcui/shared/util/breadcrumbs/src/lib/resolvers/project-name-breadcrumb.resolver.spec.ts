import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { featureScopeName } from '../transloco.scope';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ProjectNameBreadcrumbResolver } from './project-name-breadcrumb.resolver';
import { BreadcrumbsStateService } from '../application-services/state.service';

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
          provide: BreadcrumbsStateService,
          useFactory: () =>
            MockService(BreadcrumbsStateService, <any>{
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
    const stateService = TestBed.inject(BreadcrumbsStateService);
    stateService.selectedProject$ = of(project);

    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'translate')
      .withArgs(['projectsText', 'noProjectText'], Object({}), 'breadcrumbs/en')
      .and.returnValue(['Projects', 'Estimates Without A Project']);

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

    let result: any;
    subject.resolve().subscribe((r) => {
      result = r;
      expect(result).toEqual(expectedBreadcrumbsData);
    });
  });

  [
    { project: null },
    { project: undefined },
    { project: {} },
    { project: { name: '', id: null }},
    { project: { name: '', id: undefined }},
  ].forEach((testCase) => {
    it('should load the list of breadcrumbs if the estimates are without project', () => {
      const stateService = TestBed.inject(BreadcrumbsStateService);
      stateService.selectedProject$ = of(<any>testCase);

      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs(['projectsText', 'noProjectText'], Object({}), 'breadcrumbs/en')
        .and.returnValue(['Projects', 'Estimates Without A Project']);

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

      let result: any;
      subject.resolve().subscribe((r) => {
        result = r;
        expect(result).toEqual(expectedBreadcrumbsData);
      });
    });
  });
});
