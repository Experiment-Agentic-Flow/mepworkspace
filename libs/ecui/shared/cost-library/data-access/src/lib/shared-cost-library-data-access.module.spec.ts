import { async, TestBed } from '@angular/core/testing';
import { SharedCostLibraryDataAccessModule } from './shared-cost-library-data-access.module';

describe('SharedCostLibraryDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedCostLibraryDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedCostLibraryDataAccessModule).toBeDefined();
    expect(SharedCostLibraryDataAccessModule.forRoot({costLibraryURI:"http://localhost:49792/costlibraries"})).toBeDefined();
  });
});
