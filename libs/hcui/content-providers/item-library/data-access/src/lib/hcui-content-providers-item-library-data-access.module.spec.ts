import { async, TestBed } from '@angular/core/testing';
import { ItemLibraryDataAccessConfig } from './config/item-library-access.config';
import { HcuiContentProvidersItemLibraryDataAccessModule } from './hcui-content-providers-item-library-data-access.module';

describe('SharedContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersItemLibraryDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersItemLibraryDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(ItemLibraryDataAccessConfig);
    expect(config).toBeDefined();
  });
});