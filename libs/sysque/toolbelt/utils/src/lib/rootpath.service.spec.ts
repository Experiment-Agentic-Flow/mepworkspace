import { TestBed } from '@angular/core/testing';

import { RootpathService } from './rootpath.service';

describe('RootpathService', () => {
  let service: RootpathService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RootpathService);
    service = new RootpathService();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store root path value', () => {
    service.setRootPathChange('test');
    expect(localStorage.getItem('rootPath')).toBe('test');
  });

  it('should retrieve stored rootPath value', () => {
    localStorage.setItem('rootPath', 'test');
    expect(service.getRootPathChange()).toBe('test');
  });

  it('should return empty string if no rootPath value is stored', () => {
    expect(service.getRootPathChange()).toBe('');
  });
});
