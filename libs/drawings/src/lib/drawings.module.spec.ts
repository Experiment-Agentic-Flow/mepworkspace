import { async, TestBed } from '@angular/core/testing';
import { DrawingsModule } from './drawings.module';

describe('DrawingsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DrawingsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(DrawingsModule).toBeDefined();
  });
});
