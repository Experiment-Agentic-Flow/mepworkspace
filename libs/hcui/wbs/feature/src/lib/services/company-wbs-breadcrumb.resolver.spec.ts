import { TestBed } from '@angular/core/testing';
import { CompanyWbsBreadcrumbResolver } from './company-wbs-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { of, Subject } from 'rxjs';

class WbsFacadeMock {
  selectedCategory$ = new Subject<any>();
}

class TranslocoServiceMock {
  calls: { key: string; scope?: string }[] = [];
  selectTranslate(key: string, _params?: any, scope?: string) {
    this.calls.push({ key, scope });
    // simulate async with immediate emission
    // Return a more readable label derived from key (simple stub)
    const label = key.split('.').pop() || key;
    return of(label.replace(/([A-Z])/g, ' $1').trim());
  }
}

describe('CompanyWbsBreadcrumbResolver (refactored)', () => {
  let facade: WbsFacadeMock;
  let transloco: TranslocoServiceMock;
  let resolver: CompanyWbsBreadcrumbResolver;

  beforeEach(() => {
    facade = new WbsFacadeMock();
    transloco = new TranslocoServiceMock();
    resolver = new CompanyWbsBreadcrumbResolver(facade as any, transloco as any);
  });

  it('should create resolver', () => {
    expect(resolver).toBeTruthy();
  });

  it('should return single breadcrumb for base route', (done) => {
    const route: any = { routeConfig: { path: '' } };
    resolver.resolve(route).subscribe((crumbs: BreadcrumbData[]) => {
      expect(crumbs.length).toBe(1);
      expect(crumbs[0].path).toBe('/mycontent/companywbs');
      // Transloco mock recorded scoped usage
      expect(transloco.calls.find((c) => c.key === 'companyCategoryBreadcrumb' && c.scope === 'wbs')).toBeTruthy();
      done();
    });
  });

  it('should wait for selectedCategory and return two breadcrumbs for category route', (done) => {
    const route: any = { routeConfig: { path: ':companyWbsCategory' } };
    let emitted = false;
    resolver.resolve(route).subscribe((crumbs) => {
      emitted = true;
      expect(crumbs.length).toBe(2);
      const keys = transloco.calls.map((c) => `${c.scope}.${c.key}`);
      expect(keys).toContain('wbs.companyCategoryBreadcrumb');
  expect(keys.some((k) => k.startsWith('wbs.treeNames.'))).toBe(true);
      done();
    });
    // Emit category after subscription to verify it actually awaited it
    setTimeout(() => {
  expect(emitted).toBe(false);
      facade.selectedCategory$.next({ treeName: 'Work Breakdown' });
      facade.selectedCategory$.complete();
    }, 5);
  });

  it('should not emit for category route until category arrives', (done) => {
    const route: any = { routeConfig: { path: ':companyWbsCategory' } };
    let emitted = false;
    resolver.resolve(route).subscribe(() => (emitted = true));
    setTimeout(() => {
  expect(emitted).toBe(false);
      facade.selectedCategory$.next({ treeName: 'Phase' });
      facade.selectedCategory$.complete();
    }, 5);
    setTimeout(() => {
  expect(emitted).toBe(true);
      done();
    }, 20);
  });
});
