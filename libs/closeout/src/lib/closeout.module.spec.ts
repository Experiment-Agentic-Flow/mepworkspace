import { async, TestBed } from '@angular/core/testing';
import { CloseoutModule } from './closeout.module';

describe('CloseoutModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CloseoutModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(CloseoutModule).toBeDefined();
  });
});
