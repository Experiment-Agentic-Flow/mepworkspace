import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { standaloneBrowserAppGuard } from './standalone-browser-app.guard';

describe('standaloneBrowserAppGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => standaloneBrowserAppGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
