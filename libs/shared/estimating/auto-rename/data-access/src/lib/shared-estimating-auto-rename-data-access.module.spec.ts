import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingAutoRenameDataAccessModule } from './shared-estimating-auto-rename-data-access.module';
import { AutoRenameConfig } from './config/auto-rename.config';

describe('SharedEstimatingAutoRenameDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameDataAccessModule.forRoot({} as AutoRenameConfig)],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameDataAccessModule).toBeDefined();
  });
});
