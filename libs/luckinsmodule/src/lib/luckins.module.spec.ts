import { async, TestBed } from '@angular/core/testing';
import { LuckinsModule } from './luckins.module';

describe('LuckinsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LuckinsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(LuckinsModule).toBeDefined();
  });
});
