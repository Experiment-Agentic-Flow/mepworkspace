import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersItemLibraryDataAccessModule } from './shared-content-providers-item-library-data-access.module';

describe('SharedContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersItemLibraryDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersItemLibraryDataAccessModule).toBeDefined();
  });
});
