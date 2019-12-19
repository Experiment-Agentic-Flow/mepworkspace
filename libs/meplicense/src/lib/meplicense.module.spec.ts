import { async, TestBed } from '@angular/core/testing';
import { MeplicenseModule } from './meplicense.module';

describe('MeplicenseModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MeplicenseModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(MeplicenseModule).toBeDefined();
  });
});
