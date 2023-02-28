import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiContentProvidersTopazComponentDataAccessModule } from './hcui-content-providers-topaz-component-data-access.module';
import { TopazDataAccessConfig } from './config/topaz-data-access.config';

describe('HcuiContentProvidersTopazComponentDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersTopazComponentDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersTopazComponentDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(TopazDataAccessConfig);
    expect(config).toBeDefined();
  });
});
