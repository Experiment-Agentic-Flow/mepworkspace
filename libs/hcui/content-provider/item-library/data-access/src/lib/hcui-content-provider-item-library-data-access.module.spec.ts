import { waitForAsync, TestBed } from '@angular/core/testing';
import { MyContentDataAccessConfig } from './config/my-content-access.config';
import { HcuiContentProviderItemLibraryDataAccessModule } from './hcui-content-providers-my-content-data-access.module';

describe('SharedContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderItemLibraryDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProviderItemLibraryDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(MyContentDataAccessConfig);
    expect(config).toBeDefined();
  });
});
