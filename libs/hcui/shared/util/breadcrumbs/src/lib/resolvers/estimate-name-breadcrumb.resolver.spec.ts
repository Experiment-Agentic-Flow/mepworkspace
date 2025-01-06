import { TestBed } from '@angular/core/testing';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: EstimateNameBreadcrumbResolver;
  let actions$: Subject<Action>;
  let stateServiceStub: Partial<BreadcrumbsStateService>;

  beforeEach(() => {
    actions$ = new Subject();
    stateServiceStub = <BreadcrumbsStateService>{
      get selectedEstimate$() {
        return of({});
      },
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateNameBreadcrumbResolver,
        {
          provide: BreadcrumbsStateService,
          useFactory: () => stateServiceStub,
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimateNameBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs if selectedEstimate is defined', () => {
    const estimate = {
      name: 'My estimate',
    } as Estimate;
    jest.spyOn(stateServiceStub, 'selectedEstimate$', "get").mockReturnValue(of(estimate));

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'estimate-takeoff',
    };

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });

  it('should not load list of breadcrumbs if selectedEstimate is not defined', () => {
    jest.spyOn(stateServiceStub, 'selectedEstimate$', "get").mockReturnValue(of(null));

    let result: any;
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toBeUndefined();
  });
});
