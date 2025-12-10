import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AllJobsBreadcrumbResolver } from './all-jobs-breadcrumb.resolver';

describe('AllJobsBreadcrumbResolver', () => {
  let resolver: AllJobsBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        AllJobsBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
    resolver = TestBed.inject(AllJobsBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data when showAllJobs is true', (done) => {
    const expectedLabel = 'All Jobs';
    const route: any = { data: { showAllJobs: true } };

    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(expectedLabel));

    resolver.resolve(route).subscribe((breadcrumbs) => {
      expect(breadcrumbs).toHaveLength(1);
      expect(breadcrumbs[0].name).toBe(expectedLabel);
      expect(breadcrumbs[0].path).toBe('/all-jobs');
      expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.allJobs');
      done();
    });
  });

  it('should return empty array when showAllJobs is false', (done) => {
    const route: any = { data: { showAllJobs: false } };

    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('All Jobs'));

    resolver.resolve(route).subscribe((breadcrumbs) => {
      expect(breadcrumbs).toHaveLength(0);
      expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.allJobs');
      done();
    });
  });

  it('should return empty array when showAllJobs is undefined', (done) => {
    const route: any = { data: {} };

    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('All Jobs'));

    resolver.resolve(route).subscribe((breadcrumbs) => {
      expect(breadcrumbs).toHaveLength(0);
      done();
    });
  });
});
