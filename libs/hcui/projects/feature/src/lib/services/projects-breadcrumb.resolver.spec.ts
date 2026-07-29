import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { ProjectsBreadcrumbResolver } from './projects-breadcrumb.resolver';

describe('ProjectsBreadcrumbResolver', () => {
  let resolver: ProjectsBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    translocoService = MockService(TranslocoService, {
      selectTranslate: jest.fn().mockReturnValue(of('Projects')),
    });

    TestBed.configureTestingModule({
      providers: [ProjectsBreadcrumbResolver, { provide: TranslocoService, useValue: translocoService }],
    });

    resolver = TestBed.inject(ProjectsBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for Projects', (done) => {
    const route = {} as ActivatedRouteSnapshot;
    const result$ = resolver.resolve(route);

    result$.subscribe((result) => {
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('/projects');
      expect(result[0].name).toBe('Projects');
      expect(translocoService.selectTranslate).toHaveBeenCalledWith('leftNavigation.projects');
      done();
    });
  });
});
