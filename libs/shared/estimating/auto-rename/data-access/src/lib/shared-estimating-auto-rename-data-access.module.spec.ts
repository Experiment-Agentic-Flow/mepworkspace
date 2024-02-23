import { TestBed } from '@angular/core/testing';
import { SharedEstimatingAutoRenameDataAccessModule } from './shared-estimating-auto-rename-data-access.module';

describe('SharedEstimatingAutoRenameDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameDataAccessModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameDataAccessModule).toBeDefined();
  });
});
