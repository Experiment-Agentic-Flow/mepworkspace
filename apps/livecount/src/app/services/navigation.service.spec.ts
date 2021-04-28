import { TestBed } from '@angular/core/testing';

import { NavigationService } from './navigation.service';

describe('NavigationService', () => {
  let navigationService: NavigationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    navigationService = TestBed.inject(NavigationService);
  });

  it('should be created', () => {
    expect(navigationService).toBeTruthy();
  });

  it('should have menuItems = empty array', (done) => {
    navigationService.menuItems$.subscribe((items) => {
      expect(items).toEqual([]);
      done();
    });
  });

  it('should have hideSystems$ = true', (done) => {
    navigationService.hideSystems$.subscribe((hideSystem) => {
      expect(hideSystem).toEqual(true);
      done();
    });
  });
});
