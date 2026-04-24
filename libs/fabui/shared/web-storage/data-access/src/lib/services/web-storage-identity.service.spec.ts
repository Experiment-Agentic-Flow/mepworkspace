import { TestBed } from '@angular/core/testing';
import { WebStorageIdentityService } from './web-storage-identity.service';

describe('WebStorageIdentityService', () => {
  let service: WebStorageIdentityService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WebStorageIdentityService],
    });

    service = TestBed.inject(WebStorageIdentityService);
  });

  it('should initialise with null tenantId and userId', () => {
    expect(service.tenantId()).toBeNull();
    expect(service.userId()).toBeNull();
  });

  it('should update both tenantId and userId atomically when update is called', () => {
    service.update('tenant-1', 'user-1');

    expect(service.tenantId()).toBe('tenant-1');
    expect(service.userId()).toBe('user-1');
  });

  it('should clear tenantId when null is passed for tenantId', () => {
    service.update('tenant-1', 'user-1');

    service.update(null, 'user-1');

    expect(service.tenantId()).toBeNull();
    expect(service.userId()).toBe('user-1');
  });

  it('should clear userId when null is passed for userId', () => {
    service.update('tenant-1', 'user-1');

    service.update('tenant-1', null);

    expect(service.tenantId()).toBe('tenant-1');
    expect(service.userId()).toBeNull();
  });

  it('should clear both fields when null is passed for both', () => {
    service.update('tenant-1', 'user-1');

    service.update(null, null);

    expect(service.tenantId()).toBeNull();
    expect(service.userId()).toBeNull();
  });

  it('should reflect updated values after a second update call', () => {
    service.update('tenant-1', 'user-1');
    service.update('tenant-2', 'user-2');

    expect(service.tenantId()).toBe('tenant-2');
    expect(service.userId()).toBe('user-2');
  });
});
