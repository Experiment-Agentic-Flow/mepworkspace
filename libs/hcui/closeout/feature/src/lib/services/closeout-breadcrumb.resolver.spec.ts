import { EMPTY, Subject, of } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from "ng-mocks";
import { provideMockActions } from "@ngrx/effects/testing";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { ActivatedRouteSnapshot } from "@angular/router";
import { EstimateNameBreadcrumbResolver, ProjectNameBreadcrumbResolver } from "@hcworkspace/hcui/shared/util/breadcrumbs";
import { CloseoutBreadcrumbResolver } from "./closeout-breadcrumb.resolver";

describe('CloseoutBreadcrumbResolver', () => {
    let subject: CloseoutBreadcrumbResolver;
    let actions$: Subject<any>;
    const scope = [{ scope: 'closeoutFeature' }, { scope: 'test' }];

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
                CloseoutBreadcrumbResolver,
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

        subject = TestBed.inject(CloseoutBreadcrumbResolver);
    });

    [
        {
            routeTranslationKey: 'rentalEquipment',
            closeoutBreadcrumb:
            {
                name: 'Rental Equipment',
                path: 'rental-equipment',
                parentUrl: undefined
            },
        },
        {
            routeTranslationKey: 'subContractors',
            closeoutBreadcrumb:
            {
                name: 'Sub Contractors',
                path: 'sub-contractors',
                parentUrl: undefined
            },
        },
        {
            routeTranslationKey: 'generalExpenses',
            closeoutBreadcrumb:
            {
                name: 'General Expenses',
                path: 'general-expenses',
                parentUrl: undefined
            },
        },
        {
            routeTranslationKey: 'finalPricing',
            closeoutBreadcrumb:
            {
                name: 'Final Pricing',
                path: 'final-pricing',
                parentUrl: undefined
            },
        },
    ].forEach((testcase) => {
        it('should load the list of breadcrumbs based on the breadcrumbInformation value when routeTranslationKey is set', () => {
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

            const closeoutBreadcrumb: BreadcrumbData = testcase.closeoutBreadcrumb;

            const projectBreadcrumbResolver: ProjectNameBreadcrumbResolver = TestBed.inject(ProjectNameBreadcrumbResolver);
            spyOn(projectBreadcrumbResolver, 'resolve').and.returnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

            const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
                TestBed.inject(EstimateNameBreadcrumbResolver);
            spyOn(estimateNameBreadcrumbResolver, 'resolve').and.returnValue(of([estimateBreadcrumb]));

            const transloco = TestBed.inject(TranslocoService);

            spyOn(transloco, 'translate')
                .withArgs(testcase.routeTranslationKey, Object({}), 'en')
                .and.returnValue(testcase.closeoutBreadcrumb.name);

            const route: ActivatedRouteSnapshot = <any>{
                data: {
                    breadcrumbInformation: [{ key: testcase.routeTranslationKey, path: testcase.closeoutBreadcrumb.path }],
                    routeTranslationKey: testcase.routeTranslationKey
                },
                routeConfig: { path: testcase.closeoutBreadcrumb.path }
            };

            const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, closeoutBreadcrumb]
            let result;
            subject.resolve(route).subscribe((r) => (result = r));

            expect(result).toEqual(expectedBreadcrumb);
        });
    });

    [
        {
            fragment: 'directLabor',
            breadcrumbName: 'Direct Labor',
            breadcrumbInformation: [
                {
                    key: 'labor',
                    path: '/estimate-closeout/labor',
                    parentUrl: '/estimate-closeout',
                },
                {
                    key: 'directLabor',
                    path: undefined,
                    parentUrl: undefined
                }
            ]

        },
        {
            fragment: 'indirectLabor',
            breadcrumbName: 'Indirect Labor',
            breadcrumbInformation: [
                {
                    key: 'labor',
                    path: '/estimate-closeout/labor',
                    parentUrl: '/estimate-closeout',
                },
                {
                    key: 'indirectLabor',
                    path: undefined,
                    parentUrl: undefined
                }
            ]

        },
        {
            fragment: 'breakdownFactoring',
            breadcrumbName: 'Breakdown Factoring',
            breadcrumbInformation: [
                {
                    key: 'labor',
                    path: '/estimate-closeout/labor',
                    parentUrl: '/estimate-closeout',
                },
                {
                    key: 'breakdownFactoring',
                    path: undefined,
                    parentUrl: undefined
                }
            ]

        },
    ].forEach((testcase) => {
        it('should load the list of breadcrumbs based on the breadcrumbInformation value for labor subsections', () => {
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

            const laborBreadcrumb: BreadcrumbData = {
                name: 'Labor',
                path: '/estimate-closeout/labor',
                parentUrl: '/estimate-closeout',
            };
            const subsectionBreadcrumb: BreadcrumbData = {
                name: testcase.breadcrumbName,
                path: undefined,
                parentUrl: undefined
            }

            const projectBreadcrumbResolver: ProjectNameBreadcrumbResolver = TestBed.inject(ProjectNameBreadcrumbResolver);
            spyOn(projectBreadcrumbResolver, 'resolve').and.returnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

            const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
                TestBed.inject(EstimateNameBreadcrumbResolver);
            spyOn(estimateNameBreadcrumbResolver, 'resolve').and.returnValue(of([estimateBreadcrumb]));

            const transloco = TestBed.inject(TranslocoService);

            spyOn(transloco, 'translate')
                .and.returnValues('Labor', testcase.breadcrumbName);

            const route: ActivatedRouteSnapshot = <any>{
                data: {
                    breadcrumbInformation: testcase.breadcrumbInformation,
                },
                fragment: testcase.fragment
            };

            let expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, laborBreadcrumb, subsectionBreadcrumb]

            let result;
            subject.resolve(route).subscribe((r) => (result = r));

            expect(result).toEqual(expectedBreadcrumb);
        });
    });


    it('should load the list of breadcrumbs based on the breadcrumbInformation for labor path', () => {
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

        const laborBreadcrumb: BreadcrumbData = {
            name: 'Labor',
            path: '/estimate-closeout/labor',
            parentUrl: undefined
        };

        const projectBreadcrumbResolver: ProjectNameBreadcrumbResolver = TestBed.inject(ProjectNameBreadcrumbResolver);
        spyOn(projectBreadcrumbResolver, 'resolve').and.returnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

        const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
            TestBed.inject(EstimateNameBreadcrumbResolver);
        spyOn(estimateNameBreadcrumbResolver, 'resolve').and.returnValue(of([estimateBreadcrumb]));

        const transloco = TestBed.inject(TranslocoService);

        spyOn(transloco, 'translate')
            .withArgs('labor', Object({}), 'en')
            .and.returnValue('Labor');

        const route: ActivatedRouteSnapshot = <any>{
            data: {
                breadcrumbInformation: [{ key: 'labor', path: '/estimate-closeout/labor' }],
            }
        };

        const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, laborBreadcrumb]
        let result;
        subject.resolve(route).subscribe((r) => (result = r));

        expect(result).toEqual(expectedBreadcrumb);
    });
});