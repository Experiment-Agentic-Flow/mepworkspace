import { TestBed } from '@angular/core/testing';
import { SharedStylesModelModule } from './shared-styles-model.module';

describe('SharedStylesModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedStylesModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedStylesModelModule).toBeDefined();
  });
});
