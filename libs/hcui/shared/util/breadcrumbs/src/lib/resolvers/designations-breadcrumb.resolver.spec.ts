import { TestBed } from '@angular/core/testing';
import { DesignationsBreadcrumbResolver } from './designations-breadcrumb.resolver';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { of } from 'rxjs';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';

describe('DesignationsBreadcrumbResolver', () => {
  let resolver: DesignationsBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        DesignationsBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
      ],
    });
    resolver = TestBed.inject(DesignationsBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for designations', (done) => {
    const projectsBreadCrumb: BreadcrumbData = {
      name: 'Projects',
      path: '/projects',
    };
    const projectNameBreadCrumb: BreadcrumbData = {
      name: 'project',
      path: 'projectId/estimates',
    };
    const estimateBreadcrumb: BreadcrumbData = {
      name: 'estimate',
      path: 'estimate-takeoff',
    };
    const expectedDesignationsBreadcrumb: BreadcrumbData = {
      name: 'designations',
      parentUrl: '/designations',
    };

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValueOnce('designations');

    let expectedBreadcrumbs;
    resolver.resolve({} as ActivatedRouteSnapshot).subscribe((breadcrumbsData) => {
      expectedBreadcrumbs = breadcrumbsData;
      done();
    });

    expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(translocoService.translate).toHaveBeenCalledTimes(1);
    expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.designations`);
    expect(expectedBreadcrumbs).toEqual([
      projectsBreadCrumb,
      projectNameBreadCrumb,
      estimateBreadcrumb,
      expectedDesignationsBreadcrumb,
    ]);
  });
});
