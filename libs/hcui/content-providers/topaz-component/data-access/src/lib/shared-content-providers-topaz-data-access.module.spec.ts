import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProvidersTopazDataAccessModule } from './shared-content-providers-topaz-data-access.module';
import { TopazDataAccessConfig } from './config/topaz-data-access.config';

describe('SharedContentProvidersTopazDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersTopazDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersTopazDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(TopazDataAccessConfig);
    expect(config).toBeDefined();
  });
});
