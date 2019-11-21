import { async, TestBed } from '@angular/core/testing';
import { GainsightModule } from './gainsight.module';

describe('GainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [GainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(GainsightModule).toBeDefined();
  });
});
