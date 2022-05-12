import { async, TestBed } from '@angular/core/testing';
import { TwineuiCostLibraryDataAccessModule } from './twineui-cost-library-data-access.module';

describe('TwineuiCostLibraryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiCostLibraryDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiCostLibraryDataAccessModule).toBeDefined();
    expect(TwineuiCostLibraryDataAccessModule.forRoot({costLibraryURI:"http://localhost:49792/costlibraries"})).toBeDefined();
  });
});
