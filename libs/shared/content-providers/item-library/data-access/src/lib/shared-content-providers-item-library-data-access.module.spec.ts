import { async, TestBed } from '@angular/core/testing';
import { ItemLibraryDataAccessConfig } from './config/item-library-access.config';
import { SharedContentProvidersItemLibraryDataAccessModule } from './shared-content-providers-item-library-data-access.module';

describe('SharedContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersItemLibraryDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersItemLibraryDataAccessModule).toBeDefined();
  });

  it('should provide the configuration file', () => {
    const config = TestBed.inject(ItemLibraryDataAccessConfig);
    expect(config).toBeDefined();
  });
});
