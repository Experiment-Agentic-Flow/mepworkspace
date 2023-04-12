import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { ProjectNameBreadcrumbResolver  } from './project-name-breadcrumb.resolver';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsFacade } from '../../../../data-access/src/lib/+state/projects.facade';
import { ProviderScope, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

fdescribe('ProjectNameBreadcrumbResolver', () => {
  let subject: ProjectNameBreadcrumbResolver ;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ProjectNameBreadcrumbResolver ,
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

    subject = TestBed.inject(ProjectNameBreadcrumbResolver );
  });

  // it(`should load translations for the current feature scope`, () => {
  //   const project: ProjectResponse = <any>{
  //         name: 'My project',
  //         id: 'id',
  //       };

  //   const expectedScope = { scope: featureScopeName };
  //   let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
  //   translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

  //   const projectsFacade = TestBed.inject(ProjectsFacade);
  //   projectsFacade.selectedProject$ = of(project);

  //   const transloco = TestBed.inject(TranslocoService);
  //   const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

  //   const subject = TestBed.inject(ProjectNameBreadcrumbResolver);
  //   subject.resolve().subscribe();

  //   expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  // });

  // it('should load the list of breadcrumbs', () => {
  //   const project: ProjectResponse = <any>{
  //     name: 'My project',
  //     id: 'id',
  //   };
  //   const projectsFacade = TestBed.inject(ProjectsFacade);
  //   projectsFacade.selectedProject$ = of(project);

  //   const expectedBreadcrumbsData: Observable<BreadcrumbData[]> = of([
  //     {
  //       path: '/projects',
  //       name: 'Projects',
  //     },
  //     {
  //       name: project.name,
  //       path: `${project.id}/estimates`,
  //     },
  //   ]);

  //   expect(subject.resolve()).toEqual(expectedBreadcrumbsData);
  // });
});
