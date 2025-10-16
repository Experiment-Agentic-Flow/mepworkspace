import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from './shared-content-provider-topaz-discovery-data-access.module';

describe('SharedContentProvidersTopazDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderTopazDiscoveryDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProviderTopazDiscoveryDataAccessModule).toBeDefined();
  });
});
