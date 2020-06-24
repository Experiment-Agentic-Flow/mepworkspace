import { async, TestBed } from '@angular/core/testing';
import { UnitsModule } from './units.module';

describe('UnitsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [UnitsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(UnitsModule).toBeDefined();
  });
});
