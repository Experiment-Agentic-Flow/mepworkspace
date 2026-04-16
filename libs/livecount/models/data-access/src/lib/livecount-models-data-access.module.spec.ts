import { TestBed } from '@angular/core/testing';
import { LivecountModelsDataAccessModule } from './livecount-models-data-access.module';

describe('LivecountModelsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LivecountModelsDataAccessModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(LivecountModelsDataAccessModule).toBeDefined();
  });
});
