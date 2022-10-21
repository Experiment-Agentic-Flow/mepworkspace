import { async, TestBed } from '@angular/core/testing';
import { SharedContentProviderTopazDiscoveryUtilModule } from './shared-content-provider-topaz-discovery-util.module';

describe('SharedContentProviderTopazDiscoveryUtilModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderTopazDiscoveryUtilModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedContentProviderTopazDiscoveryUtilModule).toBeDefined();
  });
});
