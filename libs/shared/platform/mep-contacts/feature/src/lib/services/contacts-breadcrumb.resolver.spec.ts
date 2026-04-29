import { ContactsBreadcrumbResolver } from './contacts-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';

class TranslocoServiceMock {
  calls: { key: string; scope?: string }[] = [];
  selectTranslate(key: string, _params?: any, scope?: string) {
    this.calls.push({ key, scope });
    return of('Contacts');
  }
}

describe('ContactsBreadcrumbResolver', () => {
  let transloco: TranslocoServiceMock;
  let resolver: ContactsBreadcrumbResolver;

  beforeEach(() => {
    transloco = new TranslocoServiceMock();
    resolver = new ContactsBreadcrumbResolver(transloco as any);
  });

  it('should create', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve single contacts breadcrumb', (done) => {
    const route: any = { routeConfig: { path: '' } };
    resolver.resolve(route).subscribe((crumbs: BreadcrumbData[]) => {
      expect(crumbs.length).toBe(1);
      expect(crumbs[0].path).toBe('/contacts');
      expect(crumbs[0].name).toBe('Contacts');
      expect(transloco.calls).toEqual([{ key: 'breadcrumbContacts', scope: featureScopeName }]);
      done();
    });
  });
});
