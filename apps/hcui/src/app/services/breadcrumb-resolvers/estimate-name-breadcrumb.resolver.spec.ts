import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: EstimateNameBreadcrumbResolver;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        EstimateNameBreadcrumbResolver,
        {
          provide: EstimatesFacade,
          useFactory: () =>
            MockService(EstimatesFacade, <any>{
              selectedEstimate$: EMPTY,
            }),
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimateNameBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs if selectedEstimate is defined', () => {
    const estimate: Estimate = <any>{
      name: 'My estimate',
    };
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: 'estimate-takeoff/audit-trail',
      },
    };

    const expectedBreadcrumbsData: BreadcrumbData =
      {
        name: estimate.name,
        path: 'estimate-takeoff/audit-trail',
      }
    ;

    let emit;
    subject.resolve(route).subscribe((result) => (emit = result));
    expect(emit).toEqual(expectedBreadcrumbsData);
  });

  it('should return undefined if an estimate is not selected', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(undefined);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: ':projectId/estimates',
      },
    };
    let emit;
    subject.resolve(route).subscribe((result) => (emit = result));
    expect(emit).toBeUndefined();
  });
});
