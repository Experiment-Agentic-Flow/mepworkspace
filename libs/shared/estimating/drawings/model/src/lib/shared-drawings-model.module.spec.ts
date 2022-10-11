import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedDrawingsModelModule } from './shared-drawings-model.module';

describe('SharedDrawingsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedDrawingsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedDrawingsModelModule).toBeDefined();
  });
});
