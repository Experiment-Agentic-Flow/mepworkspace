import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProvidersLuckinsDataAccessModule } from './shared-content-providers-luckins-data-access.module';
import { LuckinsDataAccessConfig } from './config/luckins-data-access.config';

describe('SharedContentProvidersLuckinsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersLuckinsDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersLuckinsDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(LuckinsDataAccessConfig);
    expect(config).toBeDefined();
  });
});
