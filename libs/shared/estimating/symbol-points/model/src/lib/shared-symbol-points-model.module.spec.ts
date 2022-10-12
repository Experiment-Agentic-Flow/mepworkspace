import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedSymbolPointsModelModule } from './shared-symbol-points-model.module';

describe('SharedSymbolPointsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedSymbolPointsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedSymbolPointsModelModule).toBeDefined();
  });
});
