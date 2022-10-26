import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedMepEmailModelModule } from './shared-mep-email-model.module';

describe('SharedMepEmailModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedMepEmailModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedMepEmailModelModule).toBeDefined();
  });
});
