import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from './shared-content-provider-topaz-discovery-data-access.module';
import { DiscoveryDataAccessConfig } from './config/discovery-data-access.config';

describe('SharedContentProvidersTopazDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProviderTopazDiscoveryDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(DiscoveryDataAccessConfig);
    expect(config).toBeDefined();
  });
});

