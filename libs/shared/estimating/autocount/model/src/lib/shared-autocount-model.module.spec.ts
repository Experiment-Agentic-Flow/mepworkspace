import { TestBed } from '@angular/core/testing';
import { SharedAutocountModelModule } from './shared-autocount-model.module';

describe('SharedAutocountModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedAutocountModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedAutocountModelModule).toBeDefined();
  });
});
