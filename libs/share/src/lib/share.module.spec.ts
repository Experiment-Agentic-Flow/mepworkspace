import { async, TestBed } from '@angular/core/testing';
import { ShareModule } from './share.module';

describe('ShareModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ShareModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ShareModule).toBeDefined();
  });
});
