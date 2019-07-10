import { async, TestBed } from '@angular/core/testing';
import { SharedErrorModule } from './shared-error.module';

describe('SharedErrorModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedErrorModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedErrorModule).toBeDefined();
  });
});
