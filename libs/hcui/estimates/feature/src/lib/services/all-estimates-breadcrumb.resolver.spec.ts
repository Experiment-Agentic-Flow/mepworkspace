import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AllEstimatesBreadcrumbResolver } from './all-estimates-breadcrumb.resolver';

describe('AllEstimatesBreadcrumbResolver', () => {
  let resolver: AllEstimatesBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        AllEstimatesBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
    resolver = TestBed.inject(AllEstimatesBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for all estimates page', (done) => {
    const expectedLabel = 'All Estimates';
    const route: any = {};

    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(expectedLabel));

    resolver.resolve(route).subscribe((breadcrumbs) => {
      expect(breadcrumbs).toHaveLength(1);
      expect(breadcrumbs[0].name).toBe(expectedLabel);
      expect(breadcrumbs[0].path).toBe('/all-estimates');
      expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.allEstimates');
      done();
    });
  });
});
