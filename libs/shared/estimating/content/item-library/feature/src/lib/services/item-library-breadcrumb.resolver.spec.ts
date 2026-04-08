import { ItemLibraryBreadcrumbResolver } from './item-library-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { of } from 'rxjs';

// Jest-style mock similar to the Company WBS resolver spec approach
class TranslocoServiceMock {
  calls: { key: string; scope?: string }[] = [];
  selectTranslate(key: string, _params?: any, scope?: string) {
    this.calls.push({ key, scope });
    // Return observable with a readable label (stubbed translation)
    return of('Item Library');
  }
}

describe('ItemLibraryBreadcrumbResolver', () => {
  let transloco: TranslocoServiceMock;
  let resolver: ItemLibraryBreadcrumbResolver;

  beforeEach(() => {
    transloco = new TranslocoServiceMock();
    resolver = new ItemLibraryBreadcrumbResolver(transloco as any);
  });

  it('should create the resolver instance', () => {
    expect(resolver).toBeTruthy();
  });

  it('should emit a single breadcrumb with correct path and translated label', (done) => {
    // Route snapshot not used by resolver, stub minimal shape
    const route: any = { routeConfig: { path: '' } };
    resolver.resolve(route).subscribe((crumbs: BreadcrumbData[]) => {
      expect(crumbs.length).toBe(1);
      expect(crumbs[0].path).toBe('/mycontent/item-library');
      expect(crumbs[0].name).toBe('Item Library');
      // Verify transloco usage recorded
      expect(transloco.calls).toHaveLength(1);
      expect(transloco.calls[0]).toEqual({ key: 'itemLibraryBreadcrumb', scope: 'itemLibrary' });
      done();
    });
  });
});
