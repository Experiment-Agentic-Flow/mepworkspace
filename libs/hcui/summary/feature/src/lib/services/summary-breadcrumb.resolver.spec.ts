import { EMPTY, Subject, of } from "rxjs";
import { SummaryBreadcrumbResolver } from "./summary-breadcrumb.resolver";
import { TestBed } from "@angular/core/testing";
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from "ng-mocks";
import { provideMockActions } from "@ngrx/effects/testing";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { ActivatedRouteSnapshot } from "@angular/router";
import { EstimateNameBreadcrumbResolver, ProjectNameBreadcrumbResolver } from "@hcworkspace/hcui/shared/util/breadcrumbs";

describe('SummaryBreadcrumbResolver', () => {
    let subject: SummaryBreadcrumbResolver;
    let actions$: Subject<any>;
    const scope = [{ scope: 'summaryFeature' }, { scope: 'test' }];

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
                SummaryBreadcrumbResolver,
                provideMockStore({}),
                {
                    provide: ProjectNameBreadcrumbResolver,
                    useFactory: () =>
                        MockService(ProjectNameBreadcrumbResolver, <any>{
                            resolve() {
                                return EMPTY;
                            },
                        }),
                },
                {
                    provide: EstimateNameBreadcrumbResolver,
                    useFactory: () =>
                        MockService(EstimateNameBreadcrumbResolver, <any>{
                            resolve() {
                                return EMPTY;
                            },
                        }),
                },
                {
                    provide: TRANSLOCO_SCOPE,
                    useValue: {
                        scope: scope,
                    },
                    multi: true,
                },
                        provideMockActions(() => actions$),
            ],
        });

        subject = TestBed.inject(SummaryBreadcrumbResolver);
    });

    it('should load the list of breadcrumbs based on the breadcrumbInformation value', () => {
        const projectBreadCrumb: BreadcrumbData = {
            path: '/projects',
            name: 'Projects',
        };

        const projectNameBreadCrumb: BreadcrumbData = {
            name: 'My project',
            path: 'myProjectId/estimates',
        };

        const estimateBreadcrumb: BreadcrumbData = {
            name: 'My estimate',
            path: 'estimate-takeoff/audit-trail',
        };

        const summaryBreadcrumb: BreadcrumbData = {
            name: 'Summary',
            path: 'summary',
        };

        const projectBreadcrumbResolver: ProjectNameBreadcrumbResolver = TestBed.inject(ProjectNameBreadcrumbResolver);
        spyOn(projectBreadcrumbResolver, 'resolve').and.returnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

        const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
            TestBed.inject(EstimateNameBreadcrumbResolver);
        spyOn(estimateNameBreadcrumbResolver, 'resolve').and.returnValue(of([estimateBreadcrumb]));

        const transloco = TestBed.inject(TranslocoService);

        spyOn(transloco, 'translate')
            .withArgs('summary', Object({}), 'en')
            .and.returnValue('Summary');

        const route: ActivatedRouteSnapshot = <any>{
            data: {
                breadcrumbInformation: [{ key: 'summary', path: 'summary' }]
            },
        };

        const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, summaryBreadcrumb]
        let result;
        subject.resolve(route).subscribe((r) => (result = r));

        expect(result).toEqual(expectedBreadcrumb);
    });
});