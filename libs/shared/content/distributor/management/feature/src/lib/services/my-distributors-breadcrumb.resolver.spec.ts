import { TestBed } from '@angular/core/testing';
import { MyDistributorsBreadcrumbResolver } from './my-distributors-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, of, firstValueFrom } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';

class TranslocoServiceMock {
  selectTranslate(key: string, _params: any, scope: string): Observable<string> {
    return of(`${scope}.${key}`);
  }
}

function buildRouteChain(paths: string[]): ActivatedRouteSnapshot {
  const snapshots = paths.map(p => ({ routeConfig: { path: p } } as ActivatedRouteSnapshot));
  for (let i = 0; i < snapshots.length - 1; i++) {
    (snapshots[i] as any).firstChild = snapshots[i + 1];
  }
  return snapshots[0];
}

async function resolvePaths(resolver: MyDistributorsBreadcrumbResolver, paths: string[]): Promise<BreadcrumbData[]> {
  return firstValueFrom(resolver.resolve(buildRouteChain(paths)));
}

describe('MyDistributorsBreadcrumbResolver (TestBed style)', () => {
  let resolver: MyDistributorsBreadcrumbResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MyDistributorsBreadcrumbResolver,
        { provide: TranslocoService, useClass: TranslocoServiceMock }
      ]
    });
    resolver = TestBed.inject(MyDistributorsBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  describe('root segments', () => {
    it('returns root breadcrumb for empty path', async () => {
      const result = await resolvePaths(resolver, ['']);
      expect(result).toHaveLength(1);
      expect(result[0]?.path).toBe('mydistributors');
      expect(result[0]?.name).toBe('distributorManagement.myDistributors');
    });

    it('returns root breadcrumb for explicit mydistributors path', async () => {
      const result = await resolvePaths(resolver, ['mydistributors']);
      expect(result).toHaveLength(1);
      expect(result[0]?.name).toBe('distributorManagement.myDistributors');
    });
  });

  describe('child segments', () => {
    it('returns root + add for add path', async () => {
      const result = await resolvePaths(resolver, ['', 'add']);
      expect(result).toHaveLength(2);
      expect(result[0]?.name).toBe('distributorManagement.myDistributors');
      expect(result[1]?.path).toBe('mydistributors/add');
      expect(result[1]?.name).toBe('distributorManagement.addDistributor');
    });

    it('returns root + add + recommend for recommendSupplier path', async () => {
      const result = await resolvePaths(resolver, ['', 'recommendSupplier']);
      expect(result).toHaveLength(3);
      expect(result[0]?.name).toBe('distributorManagement.myDistributors');
      expect(result[1]?.name).toBe('distributorManagement.addDistributor');
      expect(result[2]?.name).toBe('distributorManagement.addDistributors.recommendSupplier');
    });
  });

  describe('fallback', () => {
    it('returns only root for unknown segment', async () => {
      const result = await resolvePaths(resolver, ['', 'unknown']);
      expect(result).toHaveLength(1);
      expect(result[0]?.name).toBe('distributorManagement.myDistributors');
    });
  });
});
