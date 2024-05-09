import { TestBed } from '@angular/core/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: EstimateNameBreadcrumbResolver;
  let actions$: Subject<Actions>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        EstimateNameBreadcrumbResolver,
        {
          provide: BreadcrumbsStateService,
          useFactory: () =>
            MockService(BreadcrumbsStateService, {
              selectedEstimate$: EMPTY,
            }),
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimateNameBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs if selectedEstimate is defined', () => {
    const estimate: Estimate = {
      name: 'My estimate',
    } as Estimate;
    const stateService = TestBed.inject(BreadcrumbsStateService);
    stateService.selectedEstimate$ = of(estimate);

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'estimate-takeoff',
    };

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });
});
