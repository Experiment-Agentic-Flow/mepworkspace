import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsBreadcrumbResolver } from './projects-breadcrumb.resolver';

describe('ProjectsBreadcrumbResolver', () => {
  let resolver: ProjectsBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [ProjectsBreadcrumbResolver, { provide: TranslocoService, useValue: translocoService }],
    });

    resolver = TestBed.inject(ProjectsBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for Projects', () => {
    const route = {} as ActivatedRouteSnapshot;
    const result = resolver.resolve(route) as BreadcrumbData[];

    expect(result).toHaveLength(1);
    expect(result[0].path).toBe('/projects');
    expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.projects');
  });
});
