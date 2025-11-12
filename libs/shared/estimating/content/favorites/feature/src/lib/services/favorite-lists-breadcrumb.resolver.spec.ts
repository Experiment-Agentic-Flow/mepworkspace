import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { FavoriteListsBreadcrumbResolver } from './favorite-lists-breadcrumb.resolver';

describe('FavoriteListsBreadcrumbResolver', () => {
  let resolver: FavoriteListsBreadcrumbResolver;
  let transloco: Partial<TranslocoService>;

  beforeEach(() => {
    transloco = {
      selectTranslate: (key: string, params: any, scope: string) => {
        return of(`${scope}:${key}`);
      },
    } as any;
    resolver = new FavoriteListsBreadcrumbResolver(transloco as TranslocoService);
  });

  it('should create the resolver instance', () => {
    expect(resolver).toBeTruthy();
  });

  it('should emit a single breadcrumb with correct path and translated label', (done) => {
    resolver.resolve(null as any).subscribe((breadcrumbs) => {
      expect(breadcrumbs.length).toBe(1);
      const crumb = breadcrumbs[0];
      expect(crumb.path).toBe('/mycontent/favorite-lists');
      expect(crumb.name).toBe('favoriteListsFeature:breadcrumbFavouritesLists');
      done();
    });
  });
});
