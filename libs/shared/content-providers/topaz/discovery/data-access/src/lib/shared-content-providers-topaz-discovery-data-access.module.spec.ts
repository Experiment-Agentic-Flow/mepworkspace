import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProvidersTopazDiscoveryDataAccessModule } from './shared-content-providers-topaz-discovery-data-access.module';
import { DiscoveryDataAccessConfig } from './config/discovery-data-access.config';

describe('SharedContentProvidersTopazDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersTopazDiscoveryDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersTopazDiscoveryDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(DiscoveryDataAccessConfig);
    expect(config).toBeDefined();
  });
});

