import { async, TestBed } from '@angular/core/testing';
import { HcuiContentProvidersItemLibraryDataAccessModule } from './hcui-content-providers-item-library-data-access.module';

describe('HcuiContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersItemLibraryDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersItemLibraryDataAccessModule).toBeDefined();
  });
});
