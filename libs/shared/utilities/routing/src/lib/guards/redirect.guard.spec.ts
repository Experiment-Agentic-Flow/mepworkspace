import { TestBed } from '@angular/core/testing';

import { RedirectGuard } from './redirect.guard';

describe('RedirectGuard', () => {
  let guard: RedirectGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RedirectGuard],
      declarations: [],
    });

    guard = TestBed.inject(RedirectGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should set valid external url parameter of route into window.location.href', () => {
    const route = <any>{ params: { externalUrl: 'valid-url' } };
    guard.window = <any>{
      location: {
        _href: 'default-url',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    const result = guard.canActivate(route, null);

    expect(result).toEqual(false);
    expect(guard.window.location.href).toEqual('valid-url');
  });

  it('should return false when invalid external url parameter of route', () => {
    const route = <any>{ params: { externalUrl: null } };

    const result = guard.canActivate(route, null);

    expect(result).toEqual(false);
  });
});
