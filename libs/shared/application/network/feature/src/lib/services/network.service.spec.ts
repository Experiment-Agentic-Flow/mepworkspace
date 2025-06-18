import { TestBed } from '@angular/core/testing';

import { NetworkService } from './network.service';

describe('NetworkServiceService', () => {
  let service: NetworkService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    service = TestBed.inject(NetworkService);
    expect(service).toBeTruthy();
  });

  it('should initialize with disconnected state as false', () => {
    service = TestBed.inject(NetworkService);
    expect(service.disconnected()).toBe(false);
  });

  it('should set disconnected state to true on offline event', () => {
    service = TestBed.inject(NetworkService);
    window.dispatchEvent(new Event('offline'));
    expect(service.disconnected()).toBe(true);
  });

  it('should set disconnected state to false on online event', () => {
    service = TestBed.inject(NetworkService);
    window.dispatchEvent(new Event('online'));
    expect(service.disconnected()).toBe(false);
  });
});
