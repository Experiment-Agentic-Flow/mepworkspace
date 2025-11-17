import { TestBed } from '@angular/core/testing';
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

  it('should resolve breadcrumb data for all jobs page', (done) => {
    const expectedLabel = 'All Jobs';
    const route: any = {};

    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(expectedLabel));

    resolver.resolve(route).subscribe((breadcrumbs) => {
      expect(breadcrumbs).toHaveLength(1);
      expect(breadcrumbs[0].name).toBe(expectedLabel);
      expect(breadcrumbs[0].path).toBe('/all-jobs');
      expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.allJobs');
      done();
    });
  });
});
