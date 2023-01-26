import { TestBed, waitForAsync } from '@angular/core/testing';
import { MyContentDataAccessConfig } from './config/my-content-access.config';
import { HcuiContentProviderItemLibraryDataAccessModule } from './hcui-content-provider-item-library-data-access.module';

describe('HcuiContentProviderItemLibraryDataAccessModule', () => {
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
