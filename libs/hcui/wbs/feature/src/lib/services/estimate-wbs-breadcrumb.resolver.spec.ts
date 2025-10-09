import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { of, Subject } from 'rxjs';
import { EstimateWbsBreadcrumbResolver } from './estimate-wbs-breadcrumb.resolver';

class WbsFacadeMock {
  selectedCategory$ = new Subject<any>();
}

class TranslocoServiceMock {
  calls: { key: string; scope?: string }[] = [];
  selectTranslate(key: string, _params?: any, scope?: string) {
    this.calls.push({ key, scope });
    const label = key.split('.').pop() || key;
    return of(label.replace(/([A-Z])/g, ' $1').trim());
  }
}

describe('EstimateWbsBreadcrumbResolver (refactored)', () => {
  let facade: WbsFacadeMock;
  let transloco: TranslocoServiceMock;
  let resolver: EstimateWbsBreadcrumbResolver;

  beforeEach(() => {
    facade = new WbsFacadeMock();
    transloco = new TranslocoServiceMock();
    resolver = new EstimateWbsBreadcrumbResolver(facade as any, transloco as any);
  });

  it('should create resolver', () => {
    expect(resolver).toBeTruthy();
  });

  it('should return single breadcrumb for base estimate route', (done) => {
    const route: any = { routeConfig: { path: '' } };
    resolver.resolve(route).subscribe((crumbs: BreadcrumbData[]) => {
      expect(crumbs.length).toBe(1);
      expect(crumbs[0].path).toBe('/estimatewbs');
      const call = transloco.calls.find((c) => c.key === 'estimateCategoryBreadcrumb' && c.scope === 'wbs');
      expect(call).toBeDefined();
      done();
    });
  });

  it('should wait for selectedCategory and return two breadcrumbs for category route', (done) => {
    const route: any = { routeConfig: { path: ':estimateWbsCategory' } };
    let emitted = false;

    resolver.resolve(route).subscribe((crumbs) => {
      emitted = true;
      expect(crumbs.length).toBe(2);
      expect(crumbs[0].path).toBe('/estimatewbs');
      expect(crumbs[1].path).toBe('/estimatewbs');

      const estimateCategoryCall = transloco.calls.find(
        (c) => c.key === 'estimateCategoryBreadcrumb' && c.scope === 'wbs'
      );
      expect(estimateCategoryCall).toBeDefined();

      const treeNameCall = transloco.calls.find(
        (c) => c.key.startsWith('treeNames.') && c.scope === 'wbs'
      );
      expect(treeNameCall).toBeDefined();
      done();
    });

    setTimeout(() => {
      expect(emitted).toBe(false);
      facade.selectedCategory$.next({ treeName: 'Work Breakdown' });
      facade.selectedCategory$.complete();
    }, 5);
  });

  it('should not emit prematurely for category route before category arrives', (done) => {
    const route: any = { routeConfig: { path: ':estimateWbsCategory' } };
    let emitted = false;

    resolver.resolve(route).subscribe(() => {
      emitted = true;
    });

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
