import { waitForAsync, TestBed } from '@angular/core/testing';
import { SymbolPointsModule } from './symbol-points.module';

describe('SymbolPointsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SymbolPointsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SymbolPointsModule).toBeDefined();
  });
});
