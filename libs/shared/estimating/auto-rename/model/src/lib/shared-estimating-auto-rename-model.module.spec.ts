import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingAutoRenameModelModule } from './shared-estimating-auto-rename-model.module';

describe('SharedEstimatingAutoRenameModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameModelModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameModelModule).toBeDefined();
  });
});
