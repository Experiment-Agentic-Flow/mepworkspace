import { TestBed } from '@angular/core/testing';
import { AutoRenameConfig } from './config/auto-rename.config';
import { SharedEstimatingAutoRenameDataAccessModule } from './shared-estimating-auto-rename-data-access.module';

describe('SharedEstimatingAutoRenameDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameDataAccessModule.forRoot({} as AutoRenameConfig)],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameDataAccessModule).toBeDefined();
  });
});
