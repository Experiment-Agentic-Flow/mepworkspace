import { TestBed } from '@angular/core/testing';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { MockService } from 'ng-mocks';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('EstimateNameBreadcrumbResolver', () => {
  let subject: EstimateNameBreadcrumbResolver;
  let actions$: Subject<Action>;
  let drawingsApiMock: Partial<DrawingsApi>;
  let estimatesApiMock: Partial<EstimatesApi>;

  beforeEach(() => {
    actions$ = new Subject();
    estimatesApiMock = <EstimatesApi>{
      get selectedEstimate$() {
        return of({});
      },
    };
    drawingsApiMock = MockService(DrawingsApi, {
      allActiveDrawings$: of(<Drawing[]>[]),
    });

    TestBed.configureTestingModule({
      providers: [
        EstimateNameBreadcrumbResolver,
        {
          provide: EstimatesApi,
          useFactory: () => estimatesApiMock,
        },
        {
          provide: DrawingsApi,
          useFactory: () => drawingsApiMock,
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
    jest.spyOn(estimatesApiMock, 'selectedEstimate$', 'get').mockReturnValue(of(estimate));

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'estimate-takeoff',
    };

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toEqual([expectedBreadcrumbsData]);
  });

  it('should set path to graphical-takeoff in breadcrumbs when digital drawings exist', () => {
    const estimate = {
      name: 'Digital Drawing Estimate',
    } as Estimate;

    const digitalDrawings = [
      { isDigitalDrawing: true, id: 'drawing1' },
      { isDigitalDrawing: false, id: 'drawing2' },
    ] as Drawing[];

    jest.spyOn(estimatesApiMock, 'selectedEstimate$', 'get').mockReturnValue(of(estimate));
    drawingsApiMock.allActiveDrawings$ = of(digitalDrawings);

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'graphical-takeoff',
    };
    expect(result).toEqual([expectedBreadcrumbsData]);
  });

  it('should set path to estimate-takeoff in breadcrumbs when no digital drawings exist', () => {
    const estimate = {
      name: 'Digital Drawing Estimate',
    } as Estimate;

    const digitalDrawings = [{ isDigitalDrawing: false, id: 'drawing1' }] as Drawing[];

    jest.spyOn(estimatesApiMock, 'selectedEstimate$', 'get').mockReturnValue(of(estimate));
    drawingsApiMock.allActiveDrawings$ = of(digitalDrawings);

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    const expectedBreadcrumbsData: BreadcrumbData = {
      name: estimate.name,
      path: 'estimate-takeoff',
    };
    expect(result).toEqual([expectedBreadcrumbsData]);
  });

  it('should not load list of breadcrumbs if selectedEstimate is not defined', () => {
    jest.spyOn(estimatesApiMock, 'selectedEstimate$', 'get').mockReturnValue(of(null));

    let result: BreadcrumbData[];
    subject.resolve().subscribe((r) => (result = r));

    expect(result).toBeUndefined();
  });
});
