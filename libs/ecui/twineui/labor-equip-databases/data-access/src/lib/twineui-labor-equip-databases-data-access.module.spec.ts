import { async, TestBed } from '@angular/core/testing';
import { TwineuiLabEqDbDataAccessModule } from './twineui-labor-equip-databases-data-access.module';

describe('TwineuiLabEqDbDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiLabEqDbDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiLabEqDbDataAccessModule).toBeDefined();
  });
});
