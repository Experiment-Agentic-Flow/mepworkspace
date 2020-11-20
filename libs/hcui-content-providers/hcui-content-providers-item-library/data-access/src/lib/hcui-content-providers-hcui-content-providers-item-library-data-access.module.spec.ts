import { async, TestBed } from '@angular/core/testing';
import { HcuiContentProvidersHcuiContentProvidersItemLibraryDataAccessModule } from './hcui-content-providers-hcui-content-providers-item-library-data-access.module';

describe('HcuiContentProvidersHcuiContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersHcuiContentProvidersItemLibraryDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersHcuiContentProvidersItemLibraryDataAccessModule).toBeDefined();
  });
});
