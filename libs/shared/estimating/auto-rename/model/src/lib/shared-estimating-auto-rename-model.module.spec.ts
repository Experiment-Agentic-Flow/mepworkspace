import { TestBed } from '@angular/core/testing';
import { SharedEstimatingAutoRenameModelModule } from './shared-estimating-auto-rename-model.module';

describe('SharedEstimatingAutoRenameModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameModelModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameModelModule).toBeDefined();
  });
});
