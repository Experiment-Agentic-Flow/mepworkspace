import { TestBed } from '@angular/core/testing';
import { SharedEstimatingContentTopazUtilModule } from './shared-content-provider-topaz-discovery-util.module';

describe('SharedEstimatingContentTopazUtilModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingContentTopazUtilModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingContentTopazUtilModule).toBeDefined();
  });
});
