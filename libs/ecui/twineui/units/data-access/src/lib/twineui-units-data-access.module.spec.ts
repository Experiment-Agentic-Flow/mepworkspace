import { async, TestBed } from '@angular/core/testing';
import { TwineuiUnitsDataAccessModule } from './twineui-units-data-access.module';

describe('TwineuiUnitsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiUnitsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiUnitsDataAccessModule).toBeDefined();
  });
});
