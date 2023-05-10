import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { provideMockActions } from '@ngrx/effects/testing';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: EstimateNameBreadcrumbResolver;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        EstimateNameBreadcrumbResolver,
        {
          provide: BreadcrumbsStateService,
          useFactory: () =>
            MockService(BreadcrumbsStateService, <any>{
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
    const stateService = TestBed.inject(BreadcrumbsStateService);
    stateService.selectedEstimate$ = of(estimate);

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'estimate-takeoff/audit-trail',
    };

    let result: any;
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });
});
